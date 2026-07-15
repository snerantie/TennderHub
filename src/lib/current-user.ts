/**
 * Server-side current user loader.
 *
 * Replaces the demoUser mock. Returns the full domain view of the logged-in
 * user — session + persisted CompanyProfile + notification prefs.
 *
 * Every authenticated Server Component / Server Action should call this.
 */

import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import type { CompanyProfile, User } from "@/lib/types";

export type CurrentUser = {
  id: string;
  fullName: string;
  email: string;
  role: User["role"];
  plan: User["plan"];
  profile: CompanyProfile | null;
  hasProfile: boolean;
};

/**
 * Returns the current user, or null if not authenticated.
 * Cached per request so multiple RSCs on the same page share one DB round-trip.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth();
  if (!session?.user?.id) return null;

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { profile: true },
  });

  if (!dbUser) return null;

  const profile: CompanyProfile | null = dbUser.profile
    ? {
        companyName: dbUser.profile.companyName,
        industries: dbUser.profile.industries as CompanyProfile["industries"],
        provinces: dbUser.profile.provinces as CompanyProfile["provinces"],
        sizeBucket:
          (dbUser.profile.sizeBucket as CompanyProfile["sizeBucket"]) ??
          "1-10",
        bbbeeLevel: dbUser.profile.bbbeeLevel ?? undefined,
        cidbGrades: dbUser.profile.cidbGrades,
        services: dbUser.profile.services,
        keywords: dbUser.profile.keywords,
      }
    : null;

  return {
    id: dbUser.id,
    fullName: dbUser.name ?? dbUser.email.split("@")[0] ?? "New user",
    email: dbUser.email,
    role: dbUser.role as User["role"],
    plan: dbUser.plan as User["plan"],
    profile,
    hasProfile: profile !== null,
  };
});

/**
 * For route handlers / server actions where an unauthenticated call should redirect.
 * Throws Next's redirect exception if no session — safe to call unconditionally.
 */
export async function requireUser(): Promise<CurrentUser> {
  const u = await getCurrentUser();
  if (!u) redirect("/login");
  return u;
}

/**
 * Same as requireUser but also enforces a completed company profile.
 */
export async function requireUserWithProfile(): Promise<CurrentUser> {
  const u = await requireUser();
  if (!u.hasProfile) redirect("/onboarding");
  return u;
}
