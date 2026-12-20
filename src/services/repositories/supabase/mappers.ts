import type { Course, Item, ItemProgress, Module, Plan, Quiz, QuizAttempt, Subscription, User } from "@/types";

/**
 * Database rows use snake_case; the app uses camelCase. These pure functions convert between them,
 * so the rest of the app never sees a database column name.
 */

export interface ProfileRow {
  id: string;
  email: string;
  name: string;
  role: User["role"];
  avatar_url: string | null;
  provider: User["provider"];
  monthly_goal: number;
  created_at: string;
}

export const toUser = (r: ProfileRow): User => ({
  id: r.id,
  email: r.email,
  name: r.name,
  role: r.role,
  avatarUrl: r.avatar_url ?? undefined,
  provider: r.provider,
  monthlyGoal: r.monthly_goal,
  createdAt: r.created_at,
});

export interface CourseRow {
  id: string;
  subject_id: string;
  title: string;
  slug: string;
  description: string;
  icon: string | null;
  status: Course["status"];
  access_level: Course["accessLevel"];
  required_entitlement: string | null;
}

export const toCourse = (r: CourseRow): Course => ({
  id: r.id,
  subjectId: r.subject_id,
  title: r.title,
  slug: r.slug,
  description: r.description,
  icon: r.icon ?? undefined,
  status: r.status,
  accessLevel: r.access_level,
  requiredEntitlement: r.required_entitlement ?? undefined,
});

export interface ModuleRow {
  id: string;
  course_id: string;
  title: string;
  sort_order: number;
}

export const toModule = (r: ModuleRow): Module => ({
  id: r.id,
  courseId: r.course_id,
  title: r.title,
  order: r.sort_order,
});

export interface ItemRow {
  id: string;
  kind: Item["kind"];
  module_id: string;
  title: string;
  sort_order: number;
  link: string | null;
  difficulty: string | null;
  /** Fields of the other item kinds (quizId, contentUrl...), so new kinds need no new columns. */
  extra: Record<string, unknown> | null;
}

export const toItem = (r: ItemRow): Item => {
  const base = { id: r.id, moduleId: r.module_id, title: r.title, order: r.sort_order };
  if (r.kind === "question") {
    return { ...base, kind: "question", link: r.link ?? "", difficulty: (r.difficulty ?? "Easy") as "Easy" };
  }
  return { ...base, ...r.extra, kind: r.kind } as Item;
};

export interface ProgressRow {
  user_id: string;
  item_id: string;
  status: ItemProgress["status"];
  solved_at: string | null;
  bookmarked: boolean;
  note: string | null;
  updated_at: string;
}

export const toProgress = (r: ProgressRow): ItemProgress => ({
  userId: r.user_id,
  itemId: r.item_id,
  status: r.status,
  solvedAt: r.solved_at ?? undefined,
  bookmarked: r.bookmarked,
  note: r.note ?? undefined,
  updatedAt: r.updated_at,
});

export const fromProgress = (p: ItemProgress): ProgressRow => ({
  user_id: p.userId,
  item_id: p.itemId,
  status: p.status,
  solved_at: p.solvedAt ?? null,
  bookmarked: p.bookmarked,
  note: p.note ?? null,
  updated_at: p.updatedAt,
});

export interface PlanRow {
  id: string;
  name: string;
  billing_type: Plan["billingType"];
  interval: Plan["interval"] | null;
  price_minor: number | null;
  currency: string | null;
  entitlements: string[];
  is_public: boolean;
  features: string[];
}

export const toPlan = (r: PlanRow): Plan => ({
  id: r.id,
  name: r.name,
  billingType: r.billing_type,
  interval: r.interval ?? undefined,
  priceMinor: r.price_minor ?? undefined,
  currency: r.currency ?? undefined,
  entitlements: r.entitlements,
  isPublic: r.is_public,
  features: r.features,
});

export interface SubscriptionRow {
  id: string;
  user_id: string;
  plan_id: string;
  status: Subscription["status"];
  current_period_end: string | null;
  source: Subscription["source"];
}

export const toSubscription = (r: SubscriptionRow): Subscription => ({
  id: r.id,
  userId: r.user_id,
  planId: r.plan_id,
  status: r.status,
  currentPeriodEnd: r.current_period_end ?? undefined,
  source: r.source,
});

export interface QuizRow {
  id: string;
  subject_id: string;
  title: string;
  description: string | null;
  required_entitlement: string | null;
  questions: Quiz["questions"];
}

export const toQuiz = (r: QuizRow): Quiz => ({
  id: r.id,
  subjectId: r.subject_id,
  title: r.title,
  description: r.description ?? undefined,
  requiredEntitlement: r.required_entitlement ?? undefined,
  questions: r.questions,
});

export interface AttemptRow {
  id: string;
  user_id: string;
  quiz_id: string;
  answers: QuizAttempt["answers"];
  score: number;
  total: number;
  completed_at: string;
}

export const toAttempt = (r: AttemptRow): QuizAttempt => ({
  id: r.id,
  userId: r.user_id,
  quizId: r.quiz_id,
  answers: r.answers,
  score: r.score,
  total: r.total,
  completedAt: r.completed_at,
});
