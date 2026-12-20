import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/core/auth";
import { can } from "@/core/permissions";
import { EmptyState, Loading } from "@/components/States";
import { Link } from "react-router-dom";

/** Sends guests to /login and remembers where they were going. */
export function RequireAuth() {
  const { user, status } = useAuth();
  const location = useLocation();
  if (status === "loading") return <Loading label="Checking your session…" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <Outlet />;
}

/** Admin-only routes. Display guard only: the service layer (and later the server) enforces it too. */
export function RequireAdmin() {
  const user = useAuth((s) => s.user);
  if (!can(user, "admin:view")) {
    return (
      <EmptyState
        icon="shield-lock"
        title="Admins only"
        action={
          <Link to="/app" className="btn btn-primary">
            Back to dashboard
          </Link>
        }
      >
        You don&apos;t have permission to view this page.
      </EmptyState>
    );
  }
  return <Outlet />;
}

/** Logged-in users skip the login/sign-up pages. */
export function GuestOnly() {
  const { user, status } = useAuth();
  if (status === "loading") return <Loading />;
  if (user) return <Navigate to="/app" replace />;
  return <Outlet />;
}
