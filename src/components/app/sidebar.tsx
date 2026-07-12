"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bookmark,
  Compass,
  FileSearch,
  LayoutDashboard,
  LifeBuoy,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { demoUser } from "@/lib/data/user";

const nav: {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { label: "Dashboard", href: "/app", icon: LayoutDashboard },
  { label: "Discover", href: "/app/discover", icon: Compass },
  { label: "Watchlist", href: "/app/watchlist", icon: Bookmark },
  { label: "AI Analyzer", href: "/app/analyzer", icon: FileSearch },
  { label: "Analytics", href: "/app/analytics", icon: BarChart3 },
];

const bottomNav = [
  { label: "Team", href: "/app/team", icon: Users },
  { label: "Settings", href: "/app/settings", icon: Settings },
  { label: "Admin console", href: "/admin", icon: Shield },
];

export function Sidebar() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/app" ? pathname === "/app" : pathname?.startsWith(href);

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border bg-card lg:flex lg:flex-col">
      <div className="flex h-16 items-center border-b border-border px-6">
        <Link href="/">
          <Logo />
        </Link>
      </div>

      <div className="flex flex-1 flex-col justify-between overflow-y-auto p-3">
        <div>
          <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Workspace
          </div>
          <nav className="flex flex-col gap-0.5">
            {nav.map((item) => (
              <NavItem
                key={item.href}
                {...item}
                active={isActive(item.href) ?? false}
              />
            ))}
          </nav>

          <div className="mt-6 rounded-lg bg-gradient-to-br from-primary/10 via-secondary/5 to-transparent p-3 ring-1 ring-inset ring-border">
            <div className="text-xs font-semibold text-primary">
              Professional plan
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              1 of 1 Analyzer runs used today
            </div>
            <Link
              href="/app/settings/billing"
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-secondary hover:underline"
            >
              Upgrade to Business →
            </Link>
          </div>
        </div>

        <div>
          <nav className="flex flex-col gap-0.5">
            {bottomNav.map((item) => (
              <NavItem
                key={item.href}
                {...item}
                active={isActive(item.href) ?? false}
              />
            ))}
            <NavItem
              label="Help & docs"
              href="/"
              icon={LifeBuoy}
              active={false}
            />
          </nav>

          <div className="mt-3 flex items-center gap-3 rounded-lg border border-border px-3 py-2.5">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
              {demoUser.fullName
                .split(" ")
                .slice(0, 2)
                .map((n) => n[0])
                .join("")}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">
                {demoUser.fullName}
              </div>
              <div className="truncate text-xs text-muted-foreground">
                {demoUser.profile.companyName}
              </div>
            </div>
            <Badge variant="brand">{demoUser.plan[0]}</Badge>
          </div>
        </div>
      </div>
    </aside>
  );
}

function NavItem({
  label,
  href,
  icon: Icon,
  active,
}: {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-accent hover:text-foreground"
      )}
    >
      <Icon
        className={cn(
          "h-4 w-4",
          active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
        )}
      />
      <span className="flex-1">{label}</span>
    </Link>
  );
}
