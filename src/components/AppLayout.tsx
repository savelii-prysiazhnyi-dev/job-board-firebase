import { ReactNode, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  Briefcase,
  CheckSquare,
  FilePlus2,
  FolderKanban,
  LogOut,
  Menu,
  Plus,
  ShieldCheck,
  User,
  Users,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { logoutUser } from "../services/authService.ts";
import { useAppStore } from "../store/useAppStore.ts";

interface NavItem {
  label: string;
  to: string;
  icon: typeof Briefcase;
  badge?: number;
}

const ROUTE_TITLES: Record<string, string> = {
  "/": "Jobs",
  "/applied-jobs": "Applied Jobs",
  "/posted-jobs": "Posted Jobs",
  "/posted-jobs/new": "New Job Post",
  "/profile": "Profile",
  "/notifications": "Notifications",
  "/admin/jobs": "Admin · All Jobs",
  "/admin/users": "Admin · All Users",
};

export default function AppLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = useAppStore((s) => s.user);
  const notifications = useAppStore((s) => s.notifications);
  const reset = useAppStore((s) => s.reset);
  const location = useLocation();
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => n.status === "unread").length;

  const workspaceItems: NavItem[] = [
    { label: "Jobs", to: "/", icon: Briefcase },
    { label: "Notifications", to: "/notifications", icon: Bell, badge: unreadCount },
  ];

  const accountItems: NavItem[] = [
    { label: "Applied Jobs", to: "/applied-jobs", icon: CheckSquare },
    { label: "Posted Jobs", to: "/posted-jobs", icon: FolderKanban },
    { label: "Profile", to: "/profile", icon: User },
  ];

  const adminItems: NavItem[] = [
    { label: "All Jobs", to: "/admin/jobs", icon: ShieldCheck },
    { label: "All Users", to: "/admin/users", icon: Users },
  ];

  const pageTitle =
    ROUTE_TITLES[location.pathname] ??
    (location.pathname.startsWith("/jobs/")
      ? "Job Overview"
      : location.pathname.startsWith("/posted-jobs/edit/")
        ? "Edit Job Post"
        : "Workspace");

  const handleLogout = async () => {
    try {
      await logoutUser();
      reset();
      navigate("/login");
    } catch {
      toast.error("Failed to sign out");
    }
  };

  const renderGroup = (title: string, items: NavItem[]) => (
    <div className="space-y-0.5">
      <p className="px-2.5 pb-1 pt-3 text-[11px] font-medium text-text-muted">{title}</p>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition ${
                isActive
                  ? "bg-surface-active text-text-primary shadow-xs"
                  : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
              }`
            }
          >
            <span className="flex items-center gap-2.5 truncate">
              <Icon className="h-4 w-4 flex-shrink-0 opacity-80" />
              <span className="truncate">{item.label}</span>
            </span>
            {item.badge !== undefined && item.badge > 0 && (
              <span className="rounded-full bg-accent-dim px-1.5 py-0.5 text-[10px] font-semibold text-accent">
                {item.badge}
              </span>
            )}
          </NavLink>
        );
      })}
    </div>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col bg-sidebar">
      <div className="flex h-12 items-center justify-between border-b border-line px-3.5">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-sm font-semibold tracking-tight text-text-primary"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-md border border-teal-500/30 bg-accent-dim text-accent">
            <Briefcase className="h-3.5 w-3.5" />
          </span>
          <span>LinearJobs</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            navigate("/posted-jobs/new");
          }}
          title="New job post"
          className="flex h-7 w-7 items-center justify-center rounded-md border border-line bg-surface text-text-secondary transition hover:border-line-strong hover:text-text-primary"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-2">
        {renderGroup("Workspace", workspaceItems)}
        {renderGroup("Your Account", accountItems)}
        {user?.role === "admin" && renderGroup("Administration", adminItems)}
      </nav>

      {user && (
        <div className="flex items-center justify-between gap-2 border-t border-line px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface text-xs font-semibold text-text-primary">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-text-primary">{user.name}</p>
              <p className="truncate text-[11px] text-text-muted capitalize">{user.role}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleLogout()}
            title="Sign out"
            className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md text-text-muted transition hover:bg-surface-hover hover:text-text-primary"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-dvh w-screen overflow-hidden bg-canvas text-text-primary">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 flex-shrink-0 border-r border-line md:block">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="w-64 border-r border-line shadow-modal">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="flex-1 bg-black/60 backdrop-blur-xs"
          >
            <X className="ml-4 mt-4 h-5 w-5 text-text-secondary" />
          </button>
        </div>
      )}

      {/* Main workspace column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 flex-shrink-0 items-center justify-between border-b border-line bg-canvas px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-line bg-surface text-text-secondary md:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-xs text-text-secondary">
              <span className="hidden text-text-muted sm:inline">Workspace</span>
              <span className="hidden text-text-muted sm:inline">/</span>
              <span className="font-medium text-text-primary">{pageTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/notifications")}
              className="relative flex h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-medium text-text-secondary transition hover:border-line-strong hover:text-text-primary"
            >
              <Bell className="h-3.5 w-3.5" />
              {unreadCount > 0 && (
                <span className="rounded-full bg-accent px-1.5 text-[10px] font-semibold text-rail">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate("/posted-jobs/new")}
              className="flex h-8 items-center gap-1.5 rounded-full border border-line-strong bg-surface-active px-3 text-xs font-medium text-text-primary transition hover:bg-text-primary hover:text-rail"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Post Job</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
