import { assertCan, ForbiddenError, hasAccess } from "@/core/permissions";
import { moveToModule, nextPatternOrder, patternNameTaken } from "@/core/patterns";
import { entitlementsFor } from "@/core/plans";
import { scoreQuiz } from "@/core/quiz";
import { session } from "@/services/auth/session";
import type { Course, ID, ItemProgress, Module, QuestionItem, Subscription, User } from "@/types";
import type {
  BillingRepository,
  ContentRepository,
  DemoRepository,
  ProgressRepository,
  QuizRepository,
  Repositories,
  UserRepository,
} from "../interfaces";
import { delay, newId, publicUser, read, resetAll, slugify, write } from "./db";

class NotAuthenticatedError extends Error {
  constructor() {
    super("Please log in again.");
    this.name = "NotAuthenticatedError";
  }
}

/** The signed-in user, as a server would derive it from the request's token. */
function me(): User {
  const id = session.get();
  const user = id ? read("users").find((u) => u.id === id) : undefined;
  if (!user) throw new NotAuthenticatedError();
  return publicUser(user);
}

const content: ContentRepository = {
  async listSubjects() {
    await delay();
    return read("subjects");
  },
  async listCourses(opts) {
    await delay();
    const courses = read("courses");
    return opts?.includeDrafts ? courses : courses.filter((c) => c.status !== "draft");
  },
  async createCourse(input) {
    await delay();
    assertCan(me(), "course:create");
    const slug = slugify(input.title);
    const course: Course = {
      id: newId("course"),
      slug,
      status: "draft",
      requiredEntitlement: `course:${slug}`,
      ...input,
    };
    write("courses", [...read("courses"), course]);
    return course;
  },
  async setCourseStatus(id, status) {
    await delay();
    assertCan(me(), "course:publish");
    const courses = read("courses");
    const course = courses.find((c) => c.id === id);
    if (!course) throw new Error("Course not found");
    const updated = { ...course, status };
    write("courses", courses.map((c) => (c.id === id ? updated : c)));
    return updated;
  },
  async listModules(courseId) {
    await delay();
    const mods = read("modules");
    return courseId ? mods.filter((m) => m.courseId === courseId) : mods;
  },
  async createPattern({ courseId, title }) {
    await delay();
    assertCan(me(), "pattern:create");
    const inCourse = read("modules").filter((m) => m.courseId === courseId);
    if (patternNameTaken(inCourse.map((m) => m.title), title)) throw new Error("A pattern with this name already exists.");
    const pattern: Module = {
      id: newId("mod"),
      courseId,
      title: title.trim(),
      order: nextPatternOrder(inCourse.map((m) => m.order)),
    };
    write("modules", [...read("modules"), pattern]);
    return pattern;
  },
  async moveQuestions(ids, moduleId) {
    await delay();
    assertCan(me(), "question:update");
    if (!read("modules").some((m) => m.id === moduleId)) throw new Error("Pattern not found");
    write("items", moveToModule(read("items"), ids, moduleId));
  },
  async listItems() {
    await delay();
    return read("items");
  },
  async listQuestions() {
    await delay();
    return read("items").filter((i): i is QuestionItem => i.kind === "question");
  },
  async createQuestion(input) {
    await delay();
    assertCan(me(), "question:create");
    const items = read("items");
    const siblings = items.filter((i) => i.moduleId === input.moduleId);
    const q: QuestionItem = { kind: "question", id: newId("q"), order: siblings.length + 1, ...input };
    write("items", [...items, q]);
    return q;
  },
  async updateQuestion(id, input) {
    await delay();
    assertCan(me(), "question:update");
    const items = read("items");
    const existing = items.find((i) => i.id === id);
    if (!existing || existing.kind !== "question") throw new Error("Question not found");
    // Changing the pattern also puts the question at the end of the new pattern.
    const moved = moveToModule(items, [id], input.moduleId);
    const updated: QuestionItem = { ...(moved.find((i) => i.id === id) as QuestionItem), ...input };
    write("items", moved.map((i) => (i.id === id ? updated : i)));
    return updated;
  },
  async deleteQuestions(ids) {
    await delay();
    assertCan(me(), "question:delete");
    const set = new Set(ids);
    write("items", read("items").filter((i) => !set.has(i.id)));
    write("progress", read("progress").filter((p) => !set.has(p.itemId)));
  },
};

function blankProgress(userId: ID, itemId: ID): ItemProgress {
  return { userId, itemId, status: "todo", bookmarked: false, updatedAt: new Date().toISOString() };
}

function applyStatus(p: ItemProgress, status: ItemProgress["status"], now: string): ItemProgress {
  if (status === p.status) return p;
  return { ...p, status, solvedAt: status === "solved" ? now : undefined, updatedAt: now };
}

const progress: ProgressRepository = {
  async listMine() {
    await delay();
    const userId = me().id;
    return read("progress").filter((p) => p.userId === userId);
  },
  async update(itemId, patch) {
    await delay(60);
    const userId = me().id;
    const all = read("progress");
    const now = new Date().toISOString();
    const existing = all.find((p) => p.userId === userId && p.itemId === itemId) ?? blankProgress(userId, itemId);
    let next: ItemProgress = { ...existing, updatedAt: now };
    if (patch.status) next = applyStatus(next, patch.status, now);
    if (patch.bookmarked !== undefined) next.bookmarked = patch.bookmarked;
    if (patch.note !== undefined) next.note = patch.note.trim() || undefined;
    const rest = all.filter((p) => !(p.userId === userId && p.itemId === itemId));
    write("progress", [...rest, next]);
    return next;
  },
  async bulkSetStatus(itemIds, status) {
    await delay();
    const userId = me().id;
    const now = new Date().toISOString();
    const ids = new Set(itemIds);
    const all = read("progress");
    const mine = new Map(all.filter((p) => p.userId === userId).map((p) => [p.itemId, p]));
    for (const id of ids) mine.set(id, applyStatus(mine.get(id) ?? blankProgress(userId, id), status, now));
    write("progress", [...all.filter((p) => p.userId !== userId), ...mine.values()]);
  },
};

const quizzes: QuizRepository = {
  async listQuizzes() {
    await delay();
    return read("quizzes");
  },
  async getQuiz(id) {
    await delay();
    return read("quizzes").find((q) => q.id === id);
  },
  async listMyAttempts() {
    await delay();
    const userId = me().id;
    return read("attempts").filter((a) => a.userId === userId);
  },
  async submitAttempt(quizId, answers) {
    await delay();
    const user = me();
    const quiz = read("quizzes").find((q) => q.id === quizId);
    if (!quiz) throw new Error("Quiz not found");
    if (quiz.requiredEntitlement && user.role !== "admin") {
      const subs = read("subscriptions").filter((s) => s.userId === user.id);
      const ents = entitlementsFor(read("plans"), subs);
      if (!hasAccess({ user, entitlements: ents }, quiz.requiredEntitlement)) throw new ForbiddenError("quiz:take");
    }
    const { score, total } = scoreQuiz(quiz, answers);
    const attempt = {
      id: newId("attempt"),
      userId: user.id,
      quizId,
      answers,
      score,
      total,
      completedAt: new Date().toISOString(),
    };
    write("attempts", [...read("attempts"), attempt]);
    return attempt;
  },
};

function replaceSubscription(userId: ID, planId: ID, source: Subscription["source"]): Subscription | null {
  const subs = read("subscriptions").filter((s) => s.userId !== userId);
  const plan = read("plans").find((p) => p.id === planId);
  if (!plan) throw new Error("Plan not found");
  if (plan.billingType === "free") {
    write("subscriptions", subs);
    return null;
  }
  const end = new Date();
  if (plan.interval === "month") end.setMonth(end.getMonth() + 1);
  if (plan.interval === "year") end.setFullYear(end.getFullYear() + 1);
  const sub: Subscription = {
    id: newId("sub"),
    userId,
    planId,
    status: "active",
    currentPeriodEnd: plan.billingType === "recurring" ? end.toISOString() : undefined,
    source,
  };
  write("subscriptions", [...subs, sub]);
  return sub;
}

const billing: BillingRepository = {
  async listPlans(opts) {
    await delay();
    const plans = read("plans");
    return opts?.includePrivate ? plans : plans.filter((p) => p.isPublic);
  },
  async listMySubscriptions() {
    await delay();
    const userId = me().id;
    return read("subscriptions").filter((s) => s.userId === userId);
  },
  async listAllSubscriptions() {
    await delay();
    assertCan(me(), "user:list");
    return read("subscriptions");
  },
  async assignPlan(userId, planId) {
    await delay();
    assertCan(me(), "plan:assign");
    return replaceSubscription(userId, planId, "admin_grant");
  },
};

const users: UserRepository = {
  async listUsers() {
    await delay();
    assertCan(me(), "user:list");
    return read("users").map(publicUser);
  },
  async updateMyProfile(input) {
    await delay();
    const user = me();
    const updated = { ...read("users").find((u) => u.id === user.id)!, ...input };
    write("users", read("users").map((u) => (u.id === user.id ? updated : u)));
    return publicUser(updated);
  },
};

/** Demo-only. Bypasses permission checks on purpose; never ship this against a real backend. */
const demo: DemoRepository = {
  async setMyRole(role) {
    await delay();
    const user = me();
    const all = read("users");
    const updated = { ...all.find((u) => u.id === user.id)!, role };
    write("users", all.map((u) => (u.id === user.id ? updated : u)));
    return publicUser(updated);
  },
  async setMyPlan(planId) {
    await delay();
    replaceSubscription(me().id, planId, "coupon");
  },
  async reset() {
    await delay();
    resetAll();
  },
};

export const localRepositories: Repositories = { content, progress, quizzes, billing, users, demo };
