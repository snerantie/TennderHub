import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import { OnboardingForm } from "./_components/onboarding-form";

export const metadata = {
  title: "Set up your workspace",
};

export default async function OnboardingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  // If they already have a profile, send them straight to the app.
  if (user.hasProfile) redirect("/app");

  return (
    <div className="container py-10">
      <div className="mb-10 text-center">
        <h1 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
          Welcome to TenderHub
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
          Two minutes of setup unlocks your personalised daily feed. You can
          refine everything later in Settings.
        </p>
      </div>
      <OnboardingForm defaultEmail={user.email} />
    </div>
  );
}
