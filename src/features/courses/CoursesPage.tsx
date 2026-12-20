import { PageHeader } from "@/components/PageHeader";
import { CourseGrid } from "./CourseGrid";

export default function CoursesPage() {
  return (
    <>
      <PageHeader title="Courses" subtitle="Free and Pro courses. Locked ones unlock with a Pro plan." />
      <CourseGrid />
    </>
  );
}
