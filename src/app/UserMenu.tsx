import { Dropdown } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { Avatar } from "@/components/Avatar";
import { useAuth } from "@/core/auth";
import { useViewer } from "@/core/queries";

/** Top-right account menu: who you are, your plan, Profile and Log out. */
export function UserMenu() {
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const { viewer } = useViewer();
  const navigate = useNavigate();
  if (!user) return null;

  async function onLogout() {
    await logout();
    navigate("/", { replace: true });
  }

  return (
    <Dropdown align="end">
      <Dropdown.Toggle variant="light" className="user-menu-toggle d-flex align-items-center gap-2 border-0 bg-transparent" id="user-menu" aria-label={`Account menu for ${user.name}`}>
        <Avatar user={user} />
        <span className="d-none d-lg-block text-start lh-sm">
          <span className="d-block fw-semibold small">{user.name}</span>
          <span className="d-block text-body-secondary" style={{ fontSize: "0.75rem" }}>
            {viewer?.plan.name ?? "…"}
            {user.role === "admin" && " · Admin"}
          </span>
        </span>
      </Dropdown.Toggle>
      <Dropdown.Menu style={{ minWidth: 240 }}>
        <div className="px-3 py-2 border-bottom mb-1">
          <div className="fw-semibold">{user.name}</div>
          <div className="small text-body-secondary text-break">{user.email}</div>
          <span className="badge text-bg-secondary mt-1">{user.provider === "google" ? "Google" : "Email"}</span>
          {user.role === "admin" && <span className="badge text-bg-primary mt-1 ms-1">Admin</span>}
        </div>
        <Dropdown.Item as={Link} to="/app/profile">
          <i className="bi bi-person me-2" aria-hidden="true" />
          Profile
        </Dropdown.Item>
        <Dropdown.Item as="button" onClick={onLogout}>
          <i className="bi bi-box-arrow-right me-2" aria-hidden="true" />
          Log out
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
}
