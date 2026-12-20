import { useSearchParams } from "react-router-dom";
import { appConfig } from "@/config/app";
import { useCourses, useModules } from "./queries";

/**
 * The course the Questions and Roadmap pages show, chosen by the "course" URL parameter.
 * Falls back to the default roadmap course. `switchable` lists courses that have content.
 */
export function useActiveCourse() {
  const [params] = useSearchParams();
  const courses = useCourses();
  const modules = useModules();
  const list = courses.data ?? [];
  const slug = params.get("course");

  const course = list.find((c) => c.slug === slug) ?? list.find((c) => c.id === appConfig.roadmapCourseId);
  const withContent = new Set((modules.data ?? []).map((m) => m.courseId));
  const switchable = list.filter((c) => c.status === "published" && withContent.has(c.id));

  return { course, courseId: course?.id ?? appConfig.roadmapCourseId, switchable };
}
