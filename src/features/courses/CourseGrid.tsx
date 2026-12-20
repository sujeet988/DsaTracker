import { Col, Row } from "react-bootstrap";
import { CardSkeleton, EmptyState, ErrorState } from "@/components/States";
import { useAuth } from "@/core/auth";
import { useCourses, useModules, useViewer } from "@/core/queries";
import { CourseCard } from "./CourseCard";

/** Published and upcoming courses. Works logged out (public pages) and logged in (app). */
export function CourseGrid() {
  const courses = useCourses();
  const modules = useModules();
  const user = useAuth((s) => s.user);
  const { viewer } = useViewer();

  if (courses.isLoading || modules.isLoading) {
    return (
      <Row className="g-3">
        {[1, 2, 3].map((n) => (
          <Col md={6} lg={4} key={n}>
            <CardSkeleton />
          </Col>
        ))}
      </Row>
    );
  }
  if (courses.error) return <ErrorState error={courses.error} onRetry={() => courses.refetch()} />;
  if (!courses.data?.length) return <EmptyState icon="collection" title="No courses yet">Check back soon.</EmptyState>;

  const accessSubject = user && viewer ? { user: viewer.user, entitlements: viewer.entitlements } : null;
  const withContent = new Set((modules.data ?? []).map((m) => m.courseId));

  return (
    <Row className="g-3">
      {courses.data.map((course) => (
        <Col md={6} lg={4} key={course.id}>
          <CourseCard course={course} viewer={accessSubject} hasContent={withContent.has(course.id)} />
        </Col>
      ))}
    </Row>
  );
}
