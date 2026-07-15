"use client";
import { Bell, LogOut, Search, User as UserIcon } from "lucide-react";
import { useState } from "react";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { initials } from "@/lib/format";

export function Topbar({
  user,
}: {
  user: {
    fullName: string;
    email: string;
    plan: "FREE" | "PROFESSIONAL" | "BUSINESS" | "ENTERPRISE";
  };
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur md:px-6">
      <div className="relative flex-1 max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search tenders, organisations, keywords…"
          className="h-10 w-full rounded-md border border-input bg-muted/40 pl-9 pr-16 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          ⌘K
        </kbd>
      </div>

      <div className="ml-auto flex items-center gap-1">
        <ThemeToggle />
        <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-secondary" />
        </Button>
        <Badge variant="brand" className="ml-1 hidden md:inline-flex">
          {user.plan}
        </Badge>

        {/* Account menu */}
        <div className="relative ml-1">
          <button
            type="button"
            aria-label="Account menu"
            onClick={() => setMenuOpen((s) => !s)}
            onBlur={() => setTimeout(() => setMenuOpen(false), 150)}
            className="grid h-9 w-9 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary hover:bg-primary/20"
          >
            {initials(user.fullName)}
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-full z-20 mt-1 w-56 rounded-md border border-border bg-popover p-1 text-sm shadow-raise">
              <div className="px-3 py-2">
                <div className="truncate text-sm font-medium">
                  {user.fullName}
                </div>
                <div className="truncate text-xs text-muted-foreground">
                  {user.email}
                </div>
              </div>
              <hr className="my-1 border-border" />
              <a
                href="/app/settings"
                className="flex w-full items-center gap-2 rounded-sm px-2.5 py-1.5 hover:bg-accent"
              >
                <UserIcon className="h-4 w-4" />
                Account settings
              </a>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="flex w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-destructive hover:bg-destructive/10"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
