export type ID = string;
export type ISODate = string;
export type Role = "learner" | "admin";
export type Difficulty = "Easy" | "Medium" | "Hard";
export const DIFFICULTIES: Difficulty[] = ["Easy", "Medium", "Hard"];

export interface User {
  id: ID;
  email: string;
  name: string;
  role: Role;
  avatarUrl?: string;
  provider: "password" | "google";
  monthlyGoal: number;
  createdAt: ISODate;
}

export interface Subject {
  id: ID;
  name: string;
  slug: string;
  status: "active" | "soon";
}

export type CourseStatus = "draft" | "published" | "soon";
export interface Course {
  id: ID;
  subjectId: ID;
  title: string;
  slug: string;
  description: string;
  /** Bootstrap Icons name, e.g. "diagram-3". */
  icon?: string;
  status: CourseStatus;
  accessLevel: "free" | "paid";
  /** e.g. "course:system-design". Free courses may omit it. */
  requiredEntitlement?: string;
}

/** A roadmap pattern (Arrays & Hashing, Graphs...) is a Module inside a course. */
export interface Module {
  id: ID;
  courseId: ID;
  title: string;
  order: number;
}

export interface ItemBase {
  id: ID;
  moduleId: ID;
  title: string;
  order: number;
}

export type QuestionItem = ItemBase & {
  kind: "question";
  link: string;
  difficulty: Difficulty;
};
export type QuizItem = ItemBase & { kind: "quiz"; quizId: ID };
export type LessonItem = ItemBase & { kind: "lesson"; contentUrl: string };
/** Later: in-browser code editor. */
export type CodingItem = ItemBase & { kind: "coding"; starterCode: string; tests: string };
/** Later: AI tutor exercise. */
export type AiItem = ItemBase & { kind: "ai"; promptTemplateId: ID };

export type Item = QuestionItem | QuizItem | LessonItem | CodingItem | AiItem;
export type ItemKind = Item["kind"];

export type ProgressStatus = "todo" | "attempted" | "solved";
export interface ItemProgress {
  userId: ID;
  itemId: ID;
  status: ProgressStatus;
  solvedAt?: ISODate;
  bookmarked: boolean;
  note?: string;
  updatedAt: ISODate;
}

export interface QuizOption {
  id: ID;
  text: string;
}
export interface QuizQuestion {
  id: ID;
  prompt: string;
  options: QuizOption[];
  correctOptionIds: ID[];
  allowMultiple: boolean;
  explanation?: string;
}
export interface Quiz {
  id: ID;
  subjectId: ID;
  title: string;
  description?: string;
  requiredEntitlement?: string;
  questions: QuizQuestion[];
}
export interface QuizAnswer {
  quizQuestionId: ID;
  selectedOptionIds: ID[];
}
export interface QuizAttempt {
  id: ID;
  userId: ID;
  quizId: ID;
  answers: QuizAnswer[];
  score: number;
  total: number;
  completedAt: ISODate;
}

export type BillingType = "free" | "recurring" | "lifetime" | "custom";
export interface Plan {
  id: ID;
  name: string;
  billingType: BillingType;
  interval?: "month" | "year";
  /** Price in minor units (cents). */
  priceMinor?: number;
  currency?: string;
  entitlements: string[];
  isPublic: boolean;
  features?: string[];
}

export type SubscriptionStatus = "active" | "trialing" | "past_due" | "canceled" | "expired";
export interface Subscription {
  id: ID;
  userId: ID;
  planId: ID;
  status: SubscriptionStatus;
  currentPeriodEnd?: ISODate;
  source: "payment" | "coupon" | "admin_grant";
}

/** What the UI needs to know about the signed-in user for permissions and access. */
export interface Viewer {
  user: User;
  /** Entitlements from active subscriptions plus the Free plan. */
  entitlements: string[];
  plan: Plan;
}
