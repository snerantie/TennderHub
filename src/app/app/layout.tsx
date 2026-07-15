import type { ReactNode } from "react";
import { Sidebar } from "@/components/app/sidebar";
import { Topbar } from "@/components/app/topbar";
import { BetaBanner } from "@/components/app/beta-banner";
import { requireUserWithProfile } from "@/lib/current-user";

export default async function AppLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireUserWithProfile();

  const sidebarUser = {
    fullName: user.fullName,
    email: user.email,
    plan: user.plan,
    companyName: user.profile?.companyName ?? "Your company",
  };
  const topbarUser = {
    fullName: user.fullName,
    email: user.email,
    plan: user.plan,
  };

  return (
    <div className="flex min-h-screen bg-muted/30">
      <Sidebar user={sidebarUser} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar user={topbarUser} />
        <BetaBanner />
        <main className="flex-1 animate-fade-in p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
