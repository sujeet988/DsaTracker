import { Container } from "react-bootstrap";
import { PageHeader } from "@/components/PageHeader";
import { CourseGrid } from "@/features/courses/CourseGrid";

export default function PublicCoursesPage() {
  return (
    <Container className="py-4">
      <PageHeader title="Courses" subtitle="Start with a free course. Paid courses unlock when you log in with a Pro plan." />
      <CourseGrid />
    </Container>
  );
}
