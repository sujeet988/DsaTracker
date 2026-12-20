import { Dropdown } from "react-bootstrap";
import { Link, NavLink } from "react-router-dom";
import { Avatar } from "@/components/Avatar";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { appConfig } from "@/config/app";
import { marketing } from "@/config/marketing";
import { NAV_ITEMS } from "@/config/navigation";
import { useAuth } from "@/core/auth";
import { can } from "@/core/permissions";
import { isPaidPlan } from "@/core/plans";
import { useSubjects, useViewer } from "@/core/queries";
import { CourseTree } from "./CourseTree";
import { OtherCourses } from "./OtherCourses";
import { SidebarProgress } from "./SidebarProgress";
import { SidebarSearch } from "./SidebarSearch";

function SectionLabel({ children }: { children: string }) {
  return <div className="sidebar-label hide-collapsed px-3 pt-3 pb-1">{children}</div>;
}

/** Sidebar content, shared by the fixed desktop sidebar and the mobile Offcanvas drawer. */
export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const user = useAuth((s) => s.user);
  const { viewer } = useViewer();
  const subjects = useSubjects();
  const activeSubject = subjects.data?.find((s) => s.slug === appConfig.activeSubjectSlug);
  const showUpgrade = appConfig.features.billing && viewer && viewer.user.role !== "admin" && !isPaidPlan(viewer.plan);
  const items = NAV_ITEMS.filter((item) => !item.permission || can(user, item.permission));

  return (
    <div className="d-flex flex-column h-100">
      <div className="d-flex align-items-center justify-content-between px-3 pt-3 pb-2">
        <Link to="/app" className="text-white" onClick={onNavigate} aria-label={`${appConfig.name} dashboard`}>
          <Logo />
        </Link>
        {/* On desktop the theme toggle lives in the top bar. */}
        <ThemeToggle className="text-white-50 d-md-none" />
      </div>

      <div className="px-3 pb-2 hide-collapsed">
        <Dropdown>
          <Dropdown.Toggle className="subject-switch w-100 text-start d-flex align-items-center justify-content-between" id="subject-switch">
            <span>
              <span className="text-white-50 small">Subject:</span> {activeSubject?.name ?? "…"}
            </span>
          </Dropdown.Toggle>
          <Dropdown.Menu className="w-100">
            {(subjects.data ?? []).map((s) => (
              <Dropdown.Item key={s.id} active={s.slug === appConfig.activeSubjectSlug} disabled={s.status === "soon"}>
                {s.name} {s.status === "soon" && <span className="badge text-bg-secondary ms-1">Soon</span>}
              </Dropdown.Item>
            ))}
          </Dropdown.Menu>
        </Dropdown>
      </div>

      <div className="px-3 pb-1 hide-collapsed">
        <SidebarSearch onNavigate={onNavigate} />
      </div>

      <div className="sidebar-scroll flex-grow-1 overflow-auto pb-2">
        <SectionLabel>{marketing.sidebar.title}</SectionLabel>
        <nav aria-label="Main" className="px-2">
          <ul className="nav flex-column gap-1">
            {items.map((item) => (
              <li className="nav-item" key={item.to}>
                {item.soon ? (
                  // TODO(extension): in-browser code editor
                  <span className="nav-link disabled" aria-disabled="true">
                    <span className={`icon-tile tone-${item.tone}`}><i className={`bi bi-${item.icon}`} aria-hidden="true" /></span>
                    <span className="nav-label">{item.label}</span>
                    <span className="badge rounded-pill text-bg-secondary ms-auto hide-collapsed">Soon</span>
                  </span>
                ) : (
                  <NavLink to={item.to} end={item.end} className="nav-link" onClick={onNavigate}>
                    <span className={`icon-tile tone-${item.tone}`}><i className={`bi bi-${item.icon}`} aria-hidden="true" /></span>
                    <span className="nav-label">{item.label}</span>
                  </NavLink>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <SectionLabel>Courses</SectionLabel>
        <nav aria-label="Courses" className="px-2">
          <CourseTree onNavigate={onNavigate} />
          <OtherCourses />
        </nav>
      </div>

      <SidebarProgress onNavigate={onNavigate} />

      {showUpgrade && (
        <div className="px-3 pb-3 hide-collapsed">
          <div className="rounded-3 p-3" style={{ background: "#1e293b" }}>
            <div className="text-white fw-semibold small mb-1">{marketing.upgradeBanner.title}</div>
            <div className="small mb-2" style={{ color: "#cbd5e1" }}>{marketing.upgradeBanner.text}</div>
            <Link to="/app/billing" className="btn btn-primary w-100" onClick={onNavigate}>
              <i className="bi bi-stars me-1" aria-hidden="true" /> Upgrade
            </Link>
          </div>
        </div>
      )}

      {user && (
        <Link to="/app/profile" onClick={onNavigate} className="user-row d-flex align-items-center gap-2 px-3 py-3 text-decoration-none" aria-label={`Profile: ${user.name}`}>
          <Avatar user={user} />
          <span className="flex-grow-1 text-truncate hide-collapsed">
            <span className="d-block fw-semibold text-truncate">{user.name}</span>
            <span className="d-block small text-truncate" style={{ color: "#cbd5e1" }}>
              {viewer?.plan.name ?? "…"}
              {user.role === "admin" && " · Admin"}
            </span>
          </span>
          <i className="bi bi-chevron-right small hide-collapsed" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
