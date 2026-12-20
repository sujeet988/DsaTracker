import type { PostgrestError, SupabaseClient } from "@supabase/supabase-js";
import { moveToModule, nextPatternOrder, patternNameTaken } from "@/core/patterns";
import { subscriptionEnd } from "@/core/plans";
import { applyStatus, blankProgress } from "@/core/progress";
import { scoreQuiz } from "@/core/quiz";
import type { Course, ID, Item, ItemProgress, Module, QuestionItem, Subject } from "@/types";
import type { ContentRepository, ProgressRepository, QuizRepository, BillingRepository, Repositories, UserRepository } from "../interfaces";
import {
  fromProgress,
  toAttempt,
  toCourse,
  toItem,
  toModule,
  toPlan,
  toProgress,
  toQuiz,
  toSubscription,
  toUser,
  type AttemptRow,
  type CourseRow,
  type ItemRow,
  type ModuleRow,
  type PlanRow,
  type ProfileRow,
  type ProgressRow,
  type QuizRow,
  type SubscriptionRow,
} from "./mappers";

/** Throws a readable error, or returns the data. Permission failures come from the database rules. */
function unwrap({ data, error }: { data: unknown; error: PostgrestError | null }): unknown {
  if (error) throw new Error(error.code === "42501" ? "You are not allowed to do that." : error.message);
  return data;
}

const newId = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;

export function createSupabaseRepositories(db: SupabaseClient): Repositories {
  async function myId(): Promise<ID> {
    const { data } = await db.auth.getUser();
    if (!data.user) throw new Error("Please log in again.");
    return data.user.id;
  }

  async function allItems(): Promise<Item[]> {
    const rows = unwrap(await db.from("items").select("*").order("sort_order"));
    return (rows as ItemRow[]).map(toItem);
  }

  const content: ContentRepository = {
    async listSubjects() {
      return unwrap(await db.from("subjects").select("*")) as Subject[];
    },
    async listCourses(opts) {
      const rows = unwrap(await db.from("courses").select("*"));
      const courses = (rows as CourseRow[]).map(toCourse);
      return opts?.includeDrafts ? courses : courses.filter((c) => c.status !== "draft");
    },
    async createCourse(input) {
      const slug = input.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const row = {
        id: newId("course"),
        subject_id: input.subjectId,
        title: input.title,
        slug,
        description: input.description,
        status: "draft",
        access_level: input.accessLevel,
        required_entitlement: `course:${slug}`,
      };
      return toCourse(unwrap(await db.from("courses").insert(row).select().single()) as CourseRow);
    },
    async setCourseStatus(id, status) {
      const row = unwrap(await db.from("courses").update({ status }).eq("id", id).select().single());
      return toCourse(row as CourseRow) satisfies Course;
    },
    async listModules(courseId) {
      let query = db.from("modules").select("*").order("sort_order");
      if (courseId) query = query.eq("course_id", courseId);
      return (unwrap(await query) as ModuleRow[]).map(toModule);
    },
    async createPattern({ courseId, title }) {
      const existing = await content.listModules(courseId);
      if (patternNameTaken(existing.map((m) => m.title), title)) throw new Error("A pattern with this name already exists.");
      const row = {
        id: newId("mod"),
        course_id: courseId,
        title: title.trim(),
        sort_order: nextPatternOrder(existing.map((m) => m.order)),
      };
      return toModule(unwrap(await db.from("modules").insert(row).select().single()) as ModuleRow) satisfies Module;
    },
    async moveQuestions(ids, moduleId) {
      const before = await allItems();
      const after = moveToModule(before, ids, moduleId);
      const changed = after.filter((item, i) => item.moduleId !== before[i].moduleId || item.order !== before[i].order);
      const rows = changed.map((i) => ({ id: i.id, module_id: i.moduleId, sort_order: i.order }));
      for (const row of rows) {
        unwrap(await db.from("items").update({ module_id: row.module_id, sort_order: row.sort_order }).eq("id", row.id));
      }
    },
    async listItems() {
      return allItems();
    },
    async listQuestions() {
      return (await allItems()).filter((i): i is QuestionItem => i.kind === "question");
    },
    async createQuestion(input) {
      const siblings = (await allItems()).filter((i) => i.moduleId === input.moduleId);
      const row = {
        id: newId("q"),
        kind: "question",
        module_id: input.moduleId,
        title: input.title,
        sort_order: siblings.length + 1,
        link: input.link,
        difficulty: input.difficulty,
      };
      return toItem(unwrap(await db.from("items").insert(row).select().single()) as ItemRow) as QuestionItem;
    },
    async updateQuestion(id, input) {
      const items = await allItems();
      const moved = moveToModule(items, [id], input.moduleId).find((i) => i.id === id);
      if (!moved) throw new Error("Question not found");
      const row = { title: input.title, link: input.link, difficulty: input.difficulty, module_id: moved.moduleId, sort_order: moved.order };
      return toItem(unwrap(await db.from("items").update(row).eq("id", id).select().single()) as ItemRow) as QuestionItem;
    },
    async deleteQuestions(ids) {
      // Progress rows are removed by the database (on delete cascade).
      unwrap(await db.from("items").delete().in("id", ids));
    },
  };

  const progress: ProgressRepository = {
    async listMine() {
      const userId = await myId();
      return (unwrap(await db.from("item_progress").select("*").eq("user_id", userId)) as ProgressRow[]).map(toProgress);
    },
    async update(itemId, patch) {
      const userId = await myId();
      const now = new Date().toISOString();
      const found = unwrap(await db.from("item_progress").select("*").eq("user_id", userId).eq("item_id", itemId).maybeSingle());
      const existing = found ? toProgress(found as ProgressRow) : blankProgress(userId, itemId, now);
      let next: ItemProgress = { ...existing, updatedAt: now };
      if (patch.status) next = applyStatus(next, patch.status, now);
      if (patch.bookmarked !== undefined) next.bookmarked = patch.bookmarked;
      if (patch.note !== undefined) next.note = patch.note.trim() || undefined;
      const saved = unwrap(await db.from("item_progress").upsert(fromProgress(next)).select().single());
      return toProgress(saved as ProgressRow);
    },
    async bulkSetStatus(itemIds, status) {
      const userId = await myId();
      const now = new Date().toISOString();
      const rows = unwrap(await db.from("item_progress").select("*").eq("user_id", userId).in("item_id", itemIds));
      const mine = new Map((rows as ProgressRow[]).map((r) => [r.item_id, toProgress(r)]));
      const next = itemIds.map((id) => applyStatus(mine.get(id) ?? blankProgress(userId, id, now), status, now));
      unwrap(await db.from("item_progress").upsert(next.map(fromProgress)));
    },
  };

  const quizzes: QuizRepository = {
    async listQuizzes() {
      return (unwrap(await db.from("quizzes").select("*")) as QuizRow[]).map(toQuiz);
    },
    async getQuiz(id) {
      const row = unwrap(await db.from("quizzes").select("*").eq("id", id).maybeSingle());
      return row ? toQuiz(row as QuizRow) : undefined;
    },
    async listMyAttempts() {
      const userId = await myId();
      return (unwrap(await db.from("quiz_attempts").select("*").eq("user_id", userId)) as AttemptRow[]).map(toAttempt);
    },
    async submitAttempt(quizId, answers) {
      const quiz = await quizzes.getQuiz(quizId);
      if (!quiz) throw new Error("Quiz not found");
      // TODO(extension): score in a database function so correct answers never reach the browser.
      const { score, total } = scoreQuiz(quiz, answers);
      const row = { user_id: await myId(), quiz_id: quizId, answers, score, total };
      return toAttempt(unwrap(await db.from("quiz_attempts").insert(row).select().single()) as AttemptRow);
    },
  };

  const billing: BillingRepository = {
    async listPlans(opts) {
      const plans = (unwrap(await db.from("plans").select("*")) as PlanRow[]).map(toPlan);
      return opts?.includePrivate ? plans : plans.filter((p) => p.isPublic);
    },
    async listMySubscriptions() {
      const userId = await myId();
      return (unwrap(await db.from("subscriptions").select("*").eq("user_id", userId)) as SubscriptionRow[]).map(toSubscription);
    },
    async listAllSubscriptions() {
      return (unwrap(await db.from("subscriptions").select("*")) as SubscriptionRow[]).map(toSubscription);
    },
    async assignPlan(userId, planId) {
      const plans = await billing.listPlans({ includePrivate: true });
      const plan = plans.find((p) => p.id === planId);
      if (!plan) throw new Error("Plan not found");
      unwrap(await db.from("subscriptions").delete().eq("user_id", userId));
      if (plan.billingType === "free") return null;
      const row = {
        user_id: userId,
        plan_id: planId,
        status: "active",
        current_period_end: subscriptionEnd(plan) ?? null,
        source: "admin_grant",
      };
      return toSubscription(unwrap(await db.from("subscriptions").insert(row).select().single()) as SubscriptionRow);
    },
  };

  const users: UserRepository = {
    async listUsers() {
      return (unwrap(await db.from("profiles").select("*")) as ProfileRow[]).map(toUser);
    },
    async updateMyProfile(input) {
      const row = { name: input.name, monthly_goal: input.monthlyGoal };
      const saved = unwrap(await db.from("profiles").update(row).eq("id", await myId()).select().single());
      return toUser(saved as ProfileRow);
    },
  };

  return { content, progress, quizzes, billing, users, demo: null };
}
