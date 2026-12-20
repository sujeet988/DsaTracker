import type {
  Course,
  ID,
  Item,
  ItemProgress,
  Module,
  Plan,
  ProgressStatus,
  QuestionItem,
  Quiz,
  QuizAnswer,
  QuizAttempt,
  Subject,
  Subscription,
  User,
} from "@/types";

/**
 * Data access contracts. The UI only talks to these interfaces (through TanStack Query hooks).
 * `local/` implements them with localStorage; `remote/` with a REST API.
 * Privileged methods check permissions for the signed-in user; a real server must do the same.
 */

export type QuestionInput = Pick<QuestionItem, "title" | "link" | "difficulty" | "moduleId">;
export type PatternInput = Pick<Module, "courseId" | "title">;
export type CourseInput = Pick<Course, "title" | "description" | "subjectId" | "accessLevel">;

export interface ContentRepository {
  listSubjects(): Promise<Subject[]>;
  listCourses(opts?: { includeDrafts?: boolean }): Promise<Course[]>;
  createCourse(input: CourseInput): Promise<Course>;
  setCourseStatus(id: ID, status: Course["status"]): Promise<Course>;
  listModules(courseId?: ID): Promise<Module[]>;
  /** Add a roadmap pattern (a module) to a course. */
  createPattern(input: PatternInput): Promise<Module>;
  /** Move questions into another pattern. */
  moveQuestions(ids: ID[], moduleId: ID): Promise<void>;
  listItems(): Promise<Item[]>;
  listQuestions(): Promise<QuestionItem[]>;
  createQuestion(input: QuestionInput): Promise<QuestionItem>;
  updateQuestion(id: ID, input: QuestionInput): Promise<QuestionItem>;
  deleteQuestions(ids: ID[]): Promise<void>;
}

export interface ProgressPatch {
  status?: ProgressStatus;
  bookmarked?: boolean;
  note?: string;
}

export interface ProgressRepository {
  /** Progress of the signed-in user. */
  listMine(): Promise<ItemProgress[]>;
  update(itemId: ID, patch: ProgressPatch): Promise<ItemProgress>;
  bulkSetStatus(itemIds: ID[], status: ProgressStatus): Promise<void>;
}

export interface QuizRepository {
  listQuizzes(): Promise<Quiz[]>;
  getQuiz(id: ID): Promise<Quiz | undefined>;
  listMyAttempts(): Promise<QuizAttempt[]>;
  /** Scores on the "server" side and stores the attempt. */
  submitAttempt(quizId: ID, answers: QuizAnswer[]): Promise<QuizAttempt>;
}

export interface BillingRepository {
  listPlans(opts?: { includePrivate?: boolean }): Promise<Plan[]>;
  listMySubscriptions(): Promise<Subscription[]>;
  listAllSubscriptions(): Promise<Subscription[]>;
  /** Admin grant: replaces the user's live subscriptions with this plan. */
  assignPlan(userId: ID, planId: ID): Promise<Subscription | null>;
}

export type ProfileInput = Pick<User, "name" | "monthlyGoal">;

export interface UserRepository {
  listUsers(): Promise<User[]>;
  updateMyProfile(input: ProfileInput): Promise<User>;
}

/** Demo-only helpers (role/plan switcher, reset). Not implemented by the remote API. */
export interface DemoRepository {
  setMyRole(role: User["role"]): Promise<User>;
  setMyPlan(planId: ID): Promise<void>;
  reset(): Promise<void>;
}

export interface Repositories {
  content: ContentRepository;
  progress: ProgressRepository;
  quizzes: QuizRepository;
  billing: BillingRepository;
  users: UserRepository;
  demo: DemoRepository | null;
}
