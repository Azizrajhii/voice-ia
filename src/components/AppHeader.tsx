import { Link, useNavigate } from "@tanstack/react-router";
import { History, LogOut, Settings, ShieldCheck, Waves } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { BrandMark, ThemeToggle } from "@/components/Brand";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const CLIENT_LINKS = [
  { to: "/dashboard", label: "Workspace", icon: Waves },
  { to: "/history", label: "History", icon: History },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

const ADMIN_LINK = { to: "/admin", label: "Admin", icon: ShieldCheck } as const;

export function AppHeader() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  function handleSignOut() {
    signOut();
    navigate({ to: "/auth" });
  }

  const links = user?.role === "admin" ? [...CLIENT_LINKS, ADMIN_LINK] : CLIENT_LINKS;

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-card/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
        <Link to="/dashboard" className="flex shrink-0 items-center gap-2.5">
          <BrandMark className="size-8 rounded-lg" />
          <span className="hidden font-display text-base font-semibold sm:inline">Souty</span>
        </Link>

        <nav className="flex items-center gap-1">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:px-3.5",
                link.to === "/admin" && "text-primary",
              )}
              activeProps={{ className: "!bg-secondary !text-foreground" }}
              activeOptions={{ exact: true }}
            >
              <link.icon className="size-4" />
              <span className="hidden sm:inline">{link.label}</span>
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1">
          <ThemeToggle />
          <Button variant="ghost" size="sm" className="rounded-full" onClick={handleSignOut}>
            <LogOut className="size-4" />
            <span className="hidden md:inline">Sign out</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
