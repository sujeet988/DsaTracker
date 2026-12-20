import { Col, Container, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import { marketing } from "@/config/marketing";
import { useAuth } from "@/core/auth";
import { CourseGrid } from "@/features/courses/CourseGrid";
import { HeroPreview } from "./HeroPreview";
import { PricingTeaser } from "./PricingTeaser";

function Section({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return (
    <Container as="section" className="py-4" id={id}>
      <h2 className="h3 mb-4">{title}</h2>
      {children}
    </Container>
  );
}

export default function HomePage() {
  const user = useAuth((s) => s.user);
  return (
    <>
      <section className="hero py-5">
        <Container>
          <Row className="align-items-center g-5">
            <Col lg={7}>
              <h1 className="display-5 fw-bold mb-3">{marketing.headline}</h1>
              <p className="lead text-body-secondary mb-4">{marketing.subhead}</p>
              <div className="d-flex flex-wrap gap-2">
                <Link to={user ? "/app" : "/signup"} className="btn btn-primary btn-lg">Start free</Link>
                <Link to="/courses" className="btn btn-outline-secondary btn-lg">Browse courses</Link>
              </div>
            </Col>
            <Col lg={5}>
              <HeroPreview />
            </Col>
          </Row>
        </Container>
      </section>

      <Section title="Everything you need to practice">
        <Row className="g-3">
          {marketing.features.map((f) => (
            <Col md={4} key={f.title}>
              <div className="card h-100 card-body">
                <span className="feature-icon mb-3"><i className={`bi bi-${f.icon}`} aria-hidden="true" /></span>
                <h3 className="h5">{f.title}</h3>
                <p className="text-body-secondary mb-0">{f.text}</p>
              </div>
            </Col>
          ))}
        </Row>
      </Section>

      <Section title="How it works">
        <Row className="g-3">
          {marketing.steps.map((s, i) => (
            <Col md={4} key={s.title}>
              <div className="d-flex gap-3">
                <span className="avatar" style={{ width: 36, height: 36 }} aria-hidden="true">{i + 1}</span>
                <div>
                  <h3 className="h6 mb-1">{s.title}</h3>
                  <p className="text-body-secondary mb-0">{s.text}</p>
                </div>
              </div>
            </Col>
          ))}
        </Row>
      </Section>

      <Section title="Courses"><CourseGrid /></Section>
      <Section title="Simple plans" id="plans"><PricingTeaser /></Section>

      <Container className="py-5">
        <div className="card card-body text-center py-5" style={{ background: "var(--brand-navy)", color: "#fff" }}>
          <h2 className="h3">{marketing.finalCta.title}</h2>
          <p style={{ color: "#cbd5e1" }}>{marketing.finalCta.text}</p>
          <div><Link to={user ? "/app" : "/signup"} className="btn btn-primary btn-lg">Start free</Link></div>
        </div>
      </Container>
    </>
  );
}
