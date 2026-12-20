import { useMemo } from "react";
import { appConfig } from "@/config/app";
import type { ID } from "@/types";
import { courseContent } from "./courses";
import { useModules, useProgress, useQuestions } from "./queries";
import { toProgressMap } from "./stats";

/** Patterns, questions and the user's progress for one course (the roadmap course by default). */
export function useLearningData(courseId: ID = appConfig.roadmapCourseId) {
  const allQuestions = useQuestions();
  const allModules = useModules();
  const progress = useProgress();
  const progressMap = useMemo(() => toProgressMap(progress.data ?? []), [progress.data]);
  const { modules, questions } = useMemo(
    () => courseContent(allModules.data ?? [], allQuestions.data ?? [], courseId),
    [allModules.data, allQuestions.data, courseId],
  );

  return {
    questions,
    modules,
    progress: progress.data ?? [],
    progressMap,
    isLoading: allQuestions.isLoading || allModules.isLoading || progress.isLoading,
    error: allQuestions.error ?? allModules.error ?? progress.error,
    refetch: () => {
      void allQuestions.refetch();
      void allModules.refetch();
      void progress.refetch();
    },
  };
}
