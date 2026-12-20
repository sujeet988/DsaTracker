import { api, json } from "@/core/apiClient";
import type {
  Course,
  Item,
  ItemProgress,
  Module,
  Plan,
  QuestionItem,
  Quiz,
  QuizAttempt,
  Subject,
  Subscription,
  User,
} from "@/types";
import type { Repositories } from "../interfaces";

/**
 * REST implementation of the repositories. Enabled with VITE_USE_API=true.
 * The endpoints are a suggested contract; the server must enforce roles and entitlements.
 */
export const remoteRepositories: Repositories = {
  content: {
    listSubjects: () => api<Subject[]>("/subjects"),
    listCourses: (opts) => api<Course[]>(`/courses${opts?.includeDrafts ? "?includeDrafts=1" : ""}`),
    createCourse: (input) => api<Course>("/courses", { method: "POST", ...json(input) }),
    setCourseStatus: (id, status) => api<Course>(`/courses/${id}`, { method: "PATCH", ...json({ status }) }),
    listModules: (courseId) => api<Module[]>(`/modules${courseId ? `?courseId=${courseId}` : ""}`),
    createPattern: (input) => api<Module>("/modules", { method: "POST", ...json(input) }),
    moveQuestions: (ids, moduleId) => api<void>("/questions/move", { method: "POST", ...json({ ids, moduleId }) }),
    listItems: () => api<Item[]>("/items"),
    listQuestions: () => api<QuestionItem[]>("/items?kind=question"),
    createQuestion: (input) => api<QuestionItem>("/questions", { method: "POST", ...json(input) }),
    updateQuestion: (id, input) => api<QuestionItem>(`/questions/${id}`, { method: "PUT", ...json(input) }),
    deleteQuestions: (ids) => api<void>("/questions/bulk-delete", { method: "POST", ...json({ ids }) }),
  },
  progress: {
    listMine: () => api<ItemProgress[]>("/me/progress"),
    update: (itemId, patch) => api<ItemProgress>(`/me/progress/${itemId}`, { method: "PATCH", ...json(patch) }),
    bulkSetStatus: (itemIds, status) => api<void>("/me/progress/bulk", { method: "POST", ...json({ itemIds, status }) }),
  },
  quizzes: {
    listQuizzes: () => api<Quiz[]>("/quizzes"),
    getQuiz: (id) => api<Quiz>(`/quizzes/${id}`),
    listMyAttempts: () => api<QuizAttempt[]>("/me/quiz-attempts"),
    submitAttempt: (quizId, answers) =>
      api<QuizAttempt>(`/quizzes/${quizId}/attempts`, { method: "POST", ...json({ answers }) }),
  },
  billing: {
    listPlans: (opts) => api<Plan[]>(`/plans${opts?.includePrivate ? "?includePrivate=1" : ""}`),
    listMySubscriptions: () => api<Subscription[]>("/me/subscriptions"),
    listAllSubscriptions: () => api<Subscription[]>("/admin/subscriptions"),
    assignPlan: (userId, planId) =>
      api<Subscription | null>(`/admin/users/${userId}/plan`, { method: "PUT", ...json({ planId }) }),
  },
  users: {
    listUsers: () => api<User[]>("/admin/users"),
    updateMyProfile: (input) => api<User>("/me", { method: "PATCH", ...json(input) }),
  },
  demo: null,
};
