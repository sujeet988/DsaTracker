import { useMemo } from "react";
import { appConfig } from "@/config/app";
import { useModules, useProgress, useQuestions } from "./queries";
import { toProgressMap } from "./stats";

/** Questions, roadmap modules and the user's progress, loaded together. */
export function useLearningData() {
  const questions = useQuestions();
  const modules = useModules(appConfig.roadmapCourseId);
  const progress = useProgress();
  const progressMap = useMemo(() => toProgressMap(progress.data ?? []), [progress.data]);

  return {
    questions: questions.data ?? [],
    modules: modules.data ?? [],
    progress: progress.data ?? [],
    progressMap,
    isLoading: questions.isLoading || modules.isLoading || progress.isLoading,
    error: questions.error ?? modules.error ?? progress.error,
    refetch: () => {
      void questions.refetch();
      void modules.refetch();
      void progress.refetch();
    },
  };
}
