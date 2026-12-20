import { Offcanvas } from "react-bootstrap";
import { Link, NavLink, Outlet } from "react-router-dom";
import { Avatar } from "@/components/Avatar";
import { Logo } from "@/components/Logo";
import { appConfig } from "@/config/app";
import { NAV_ITEMS } from "@/config/navigation";
import { useAuth } from "@/core/auth";
import { useUi } from "@/core/ui";
import { SidebarContent } from "./Sidebar";
import { TopbarStats } from "./TopbarStats";
import { UserMenu } from "./UserMenu";
import { ThemeToggle } from "@/components/ThemeToggle";

const BOTTOM_TABS = NAV_ITEMS.filter((item) => item.bottomTab);

export function AppLayout() {
  const user = useAuth((s) => s.user);
  const { drawerOpen, setDrawer, sidebarCollapsed, toggleSidebar } = useUi();
  const close = () => setDrawer(false);

  return (
    <div className="app-shell" data-sidebar={sidebarCollapsed ? "collapsed" : "expanded"}>
      <a href="#main" className="skip-link btn btn-primary">
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="sidebar sidebar-fixed d-none d-md-block" aria-label="Sidebar">
        <SidebarContent />
      </aside>

      <button
        type="button"
        className="sidebar-toggle d-none d-md-flex"
        onClick={toggleSidebar}
        aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-expanded={!sidebarCollapsed}
      >
        <i className={`bi bi-chevron-${sidebarCollapsed ? "right" : "left"}`} aria-hidden="true" />
      </button>

      {/* Mobile top bar */}
      <header className="topbar d-flex d-md-none align-items-center justify-content-between px-1">
        <button type="button" className="btn btn-icon" onClick={() => setDrawer(true)} aria-label="Open menu" aria-controls="app-drawer" aria-expanded={drawerOpen}>
          <i className="bi bi-list fs-4" aria-hidden="true" />
        </button>
        <Link to="/app" className="text-white" aria-label={`${appConfig.name} dashboard`}>
          <Logo />
        </Link>
        <Link to="/app/profile" className="btn btn-icon" aria-label="Profile">
          {user && <Avatar user={user} />}
        </Link>
      </header>

      <Offcanvas show={drawerOpen} onHide={close} className="sidebar d-md-none" id="app-drawer" aria-label="Menu">
        <Offcanvas.Header closeButton closeVariant="white" className="pb-0" />
        <Offcanvas.Body className="p-0">
          <SidebarContent onNavigate={close} />
        </Offcanvas.Body>
      </Offcanvas>

      <div className="app-main">
        {/* Desktop top bar: your stats and account at the top right */}
        <header className="topbar-desktop d-none d-md-flex align-items-center gap-2 px-4">
          <button type="button" className="btn btn-icon me-auto" onClick={toggleSidebar} aria-label="Toggle sidebar" aria-expanded={!sidebarCollapsed}>
            <i className="bi bi-list fs-4" aria-hidden="true" />
          </button>
          <TopbarStats />
          <ThemeToggle />
          <UserMenu />
        </header>
        <main id="main" tabIndex={-1}>
          <div className="container-fluid px-3 px-lg-4 py-4" style={{ maxWidth: 1200 }}>
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile bottom tabs */}
      <nav className="bottom-tabs d-flex d-md-none" aria-label="Quick navigation">
        {BOTTOM_TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end}>
            <i className={`bi bi-${t.icon}`} aria-hidden="true" />
            {t.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
