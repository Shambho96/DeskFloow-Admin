import { useEffect, useState } from "react";
import {
  Activity,
  Building2,
  ExternalLink,
  LogOut,
  Moon,
  PlusCircle,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

const navItems = [
  { to: "/clients", label: "Clients & Outlets", icon: Building2 },
  { to: "/onboarding", label: "New Onboarding", icon: PlusCircle },
  { to: "/monitor", label: "Sync & Webhook Monitor", icon: Activity },
];

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isMock = import.meta.env.VITE_USE_MOCK_DATA !== "false";

  const [dark, setDark] = useState(() => {
    return localStorage.getItem("deskfloow_admin_theme") === "dark";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("deskfloow_admin_theme", dark ? "dark" : "light");
  }, [dark]);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <aside className="w-64 shrink-0 bg-sidebar text-sidebar-foreground flex flex-col border-r border-sidebar-border">
        <div className="px-5 py-5 border-b border-sidebar-border flex items-center gap-3">
          <div className="h-9 w-9 shrink-0 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-xs">
            <ShieldCheck className="h-5 w-5" strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-sm tracking-tight text-sidebar-foreground truncate">
              DeskFloow Admin
            </div>
            <div className="text-[11px] text-muted-foreground truncate">
              admin.deskfloow.in
            </div>
          </div>
        </div>

        <div className="px-4 pt-5 pb-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-2">
            Operations
          </div>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3.5 border-t border-sidebar-border space-y-2.5">
          <div className="rounded-xl bg-card border border-border p-3 shadow-2xs">
            <div className="text-[10px] uppercase tracking-wider text-primary font-bold">
              {user?.role || "SUPER_ADMIN"}
            </div>
            <div className="text-xs font-semibold text-card-foreground truncate mt-0.5">
              {user?.name}
            </div>
            <div className="text-[11px] text-muted-foreground truncate">
              {user?.email}
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="w-full"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            Sign Out
          </Button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-10 h-14 bg-card/85 backdrop-blur-md border-b border-border px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <Badge variant={isMock ? "warning" : "success"}>
              <span
                className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                  isMock ? "bg-amber-500" : "bg-emerald-500"
                }`}
              />
              {isMock ? "Sandbox / Interactive Preview" : "Live Backend Connected"}
            </Badge>
            <span className="hidden sm:inline text-xs text-muted-foreground truncate">
              ZimmerStack Company Webhook: Active
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setDark((d) => !d)}
              title={dark ? "Switch to light theme" : "Switch to dark theme"}
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button asChild variant="secondary" size="sm">
              <a href="http://localhost:5173" target="_blank" rel="noreferrer">
                Open Hotel PMS
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            </Button>
          </div>
        </header>

        <main className="flex-1 min-w-0">
          <div className="max-w-7xl mx-auto px-6 py-7">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
