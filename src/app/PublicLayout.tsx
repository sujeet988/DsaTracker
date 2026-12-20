import { Container } from "react-bootstrap";
import { Link, NavLink, Outlet } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { appConfig } from "@/config/app";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/core/auth";

export function PublicLayout() {
  const user = useAuth((s) => s.user);
  return (
    <>
      <a href="#main" className="skip-link btn btn-primary">
        Skip to content
      </a>
      <header className="public-header sticky-top">
        <Container className="d-flex align-items-center justify-content-between py-2 gap-2">
          <Link to="/" className="text-body" aria-label={`${appConfig.name} home`}>
            <span className="d-none d-sm-inline">
              <Logo />
            </span>
            <span className="d-sm-none">
              <Logo wordmark={false} />
            </span>
          </Link>
          <nav aria-label="Main" className="d-flex align-items-center gap-1 gap-sm-2">
            <NavLink to="/courses" className="btn btn-link text-body px-2">
              Courses
            </NavLink>
            {user ? (
              <Link to="/app" className="btn btn-primary">
                Dashboard
              </Link>
            ) : (
              <>
                <NavLink to="/login" className="btn btn-link text-body px-2">
                  Log in
                </NavLink>
                <Link to="/signup" className="btn btn-primary">
                  Sign up
                </Link>
              </>
            )}
            <ThemeToggle className="d-none d-sm-inline-flex" />
          </nav>
        </Container>
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="border-top py-4 mt-5">
        <Container className="small text-body-secondary d-flex flex-wrap justify-content-between gap-2">
          <span>© {new Date().getFullYear()} {appConfig.name} · Demo build</span>
          <span>{appConfig.tagline}</span>
        </Container>
      </footer>
    </>
  );
}
