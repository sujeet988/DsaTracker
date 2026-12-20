import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { repos } from "@/services";
import type { CourseInput, PatternInput, ProfileInput, ProgressPatch, QuestionInput } from "@/services/repositories/interfaces";
import type { Course, ID, ItemProgress, ProgressStatus, QuizAnswer, Viewer } from "@/types";
import { useAuth } from "./auth";
import { currentPlan, entitlementsFor } from "./plans";

/** Query keys in one place so invalidation stays consistent. */
export const qk = {
  subjects: ["subjects"] as const,
  courses: (drafts = false) => ["courses", { drafts }] as const,
  modules: (courseId?: ID) => ["modules", courseId] as const,
  questions: ["questions"] as const,
  progress: (userId?: ID) => ["progress", userId] as const,
  quizzes: ["quizzes"] as const,
  quiz: (id: ID) => ["quizzes", id] as const,
  attempts: (userId?: ID) => ["attempts", userId] as const,
  plans: (all = false) => ["plans", { all }] as const,
  mySubs: (userId?: ID) => ["subscriptions", "me", userId] as const,
  allSubs: ["subscriptions", "all"] as const,
  users: ["users"] as const,
};

const uid = () => useAuth.getState().user?.id;

export const useSubjects = () => useQuery({ queryKey: qk.subjects, queryFn: () => repos.content.listSubjects() });
export const useCourses = (includeDrafts = false) =>
  useQuery({ queryKey: qk.courses(includeDrafts), queryFn: () => repos.content.listCourses({ includeDrafts }) });
export const useModules = (courseId?: ID) =>
  useQuery({ queryKey: qk.modules(courseId), queryFn: () => repos.content.listModules(courseId) });
export const useQuestions = () => useQuery({ queryKey: qk.questions, queryFn: () => repos.content.listQuestions() });

export function useProgress() {
  const userId = useAuth((s) => s.user?.id);
  return useQuery({ queryKey: qk.progress(userId), queryFn: () => repos.progress.listMine(), enabled: !!userId });
}

export const useQuizzes = () => useQuery({ queryKey: qk.quizzes, queryFn: () => repos.quizzes.listQuizzes() });
export const useQuiz = (id: ID) => useQuery({ queryKey: qk.quiz(id), queryFn: () => repos.quizzes.getQuiz(id) });

export function useAttempts() {
  const userId = useAuth((s) => s.user?.id);
  return useQuery({ queryKey: qk.attempts(userId), queryFn: () => repos.quizzes.listMyAttempts(), enabled: !!userId });
}

export const usePlans = (includePrivate = false) =>
  useQuery({ queryKey: qk.plans(includePrivate), queryFn: () => repos.billing.listPlans({ includePrivate }) });

/** The signed-in user plus their plan and entitlements. */
export function useViewer(): { viewer: Viewer | null; isLoading: boolean } {
  const user = useAuth((s) => s.user);
  const plans = usePlans(true);
  const subs = useQuery({
    queryKey: qk.mySubs(user?.id),
    queryFn: () => repos.billing.listMySubscriptions(),
    enabled: !!user,
  });
  if (!user || !plans.data || !subs.data) return { viewer: null, isLoading: !!user };
  return {
    viewer: {
      user,
      plan: currentPlan(plans.data, subs.data),
      entitlements: entitlementsFor(plans.data, subs.data),
    },
    isLoading: false,
  };
}

export const useUsers = (enabled = true) =>
  useQuery({ queryKey: qk.users, queryFn: () => repos.users.listUsers(), enabled });
export const useAllSubscriptions = (enabled = true) =>
  useQuery({ queryKey: qk.allSubs, queryFn: () => repos.billing.listAllSubscriptions(), enabled });

// ---------- Mutations ----------

export function useUpdateProgress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, patch }: { itemId: ID; patch: ProgressPatch }) => repos.progress.update(itemId, patch),
    // Optimistic update so status and bookmark toggles feel instant.
    onMutate: async ({ itemId, patch }) => {
      const key = qk.progress(uid());
      await qc.cancelQueries({ queryKey: key });
      const prev = qc.getQueryData<ItemProgress[]>(key);
      if (prev) {
        const now = new Date().toISOString();
        const existing = prev.find((p) => p.itemId === itemId);
        const base: ItemProgress = existing ?? {
          userId: uid()!,
          itemId,
          status: "todo",
          bookmarked: false,
          updatedAt: now,
        };
        const next: ItemProgress = { ...base, ...patch, updatedAt: now };
        if (patch.status && patch.status !== base.status) next.solvedAt = patch.status === "solved" ? now : undefined;
        qc.setQueryData(key, [...prev.filter((p) => p.itemId !== itemId), next]);
      }
      return { prev, key };
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(ctx.key, ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["progress"] }),
  });
}

export function useBulkStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ ids, status }: { ids: ID[]; status: ProgressStatus }) => repos.progress.bulkSetStatus(ids, status),
    onSettled: () => qc.invalidateQueries({ queryKey: ["progress"] }),
  });
}

export function useSaveQuestion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id?: ID; input: QuestionInput }) =>
      id ? repos.content.updateQuestion(id, input) : repos.content.createQuestion(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.questions }),
  });
}

export function useCreatePattern() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: PatternInput) => repos.content.createPattern(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["modules"] }),
  });
}

export function useMoveQuestions() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ ids, moduleId }: { ids: ID[]; moduleId: ID }) => repos.content.moveQuestions(ids, moduleId),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.questions }),
  });
}

export function useDeleteQuestions() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids: ID[]) => repos.content.deleteQuestions(ids),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.questions });
      qc.invalidateQueries({ queryKey: ["progress"] });
    },
  });
}

export function useSubmitQuiz() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ quizId, answers }: { quizId: ID; answers: QuizAnswer[] }) =>
      repos.quizzes.submitAttempt(quizId, answers),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attempts"] }),
  });
}

export function useCreateCourse() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CourseInput) => repos.content.createCourse(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["courses"] }),
  });
}

export function useSetCourseStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: ID; status: Course["status"] }) => repos.content.setCourseStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["courses"] }),
  });
}

export function useAssignPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, planId }: { userId: ID; planId: ID }) => repos.billing.assignPlan(userId, planId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["subscriptions"] }),
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  const setUser = useAuth((s) => s.setUser);
  return useMutation({
    mutationFn: (input: ProfileInput) => repos.users.updateMyProfile(input),
    onSuccess: (user) => {
      setUser(user);
      qc.invalidateQueries({ queryKey: qk.users });
    },
  });
}
