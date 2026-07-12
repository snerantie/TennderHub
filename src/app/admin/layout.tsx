import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { AdminNav } from "./_components/admin-nav";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
        <div className="flex h-16 items-center gap-4 px-6">
          <Link href="/">
            <Logo />
          </Link>
          <Badge variant="destructive" className="uppercase">Admin console</Badge>
          <div className="ml-auto flex items-center gap-3 text-xs text-muted-foreground">
            <Link href="/app" className="hover:text-foreground">
              ← Back to product
            </Link>
            <ThemeToggle />
          </div>
        </div>
        <AdminNav />
      </header>
      <main className="animate-fade-in p-6 lg:p-8">{children}</main>
    </div>
  );
}
