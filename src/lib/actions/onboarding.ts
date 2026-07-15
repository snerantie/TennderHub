"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/current-user";
import { prisma } from "@/lib/db";

const provinceCodes = [
  "GT",
  "KZN",
  "WC",
  "EC",
  "FS",
  "LP",
  "MP",
  "NW",
  "NC",
  "NATIONAL",
] as const;

const sizeBuckets = ["1-10", "11-50", "51-200", "201-500", "500+"] as const;

const schema = z.object({
  companyName: z.string().min(2, "Company name is required.").max(200),
  industries: z
    .array(z.string().min(1))
    .min(1, "Pick at least one industry.")
    .max(15),
  provinces: z
    .array(z.enum(provinceCodes))
    .min(1, "Pick at least one province."),
  sizeBucket: z.enum(sizeBuckets),
  bbbeeLevel: z
    .union([
      z
        .string()
        .regex(/^\d+$/)
        .transform((s) => parseInt(s, 10)),
      z.number().int().min(1).max(8),
      z.literal("").transform(() => undefined),
      z.undefined(),
    ])
    .optional(),
  cidbGrades: z.array(z.string()).default([]),
  services: z.array(z.string()).default([]),
  keywords: z.array(z.string()).default([]),
});

type FieldErrors = Partial<Record<keyof z.infer<typeof schema>, string>>;

export type OnboardingState = {
  errors?: FieldErrors;
  message?: string;
} | null;

export async function saveOnboarding(
  _prev: OnboardingState,
  formData: FormData
): Promise<OnboardingState> {
  const user = await requireUser();

  const raw = {
    companyName: String(formData.get("companyName") ?? "").trim(),
    industries: getAll(formData, "industries"),
    provinces: getAll(formData, "provinces"),
    sizeBucket: String(formData.get("sizeBucket") ?? "1-10"),
    bbbeeLevel: String(formData.get("bbbeeLevel") ?? "").trim() || undefined,
    cidbGrades: getAll(formData, "cidbGrades"),
    services: splitCsv(String(formData.get("services") ?? "")),
    keywords: splitCsv(String(formData.get("keywords") ?? "")),
  };

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const flat = parsed.error.flatten();
    const errors: FieldErrors = {};
    for (const [k, v] of Object.entries(flat.fieldErrors)) {
      if (v && v.length) errors[k as keyof FieldErrors] = v[0];
    }
    return {
      errors,
      message: "Please fix the errors below.",
    };
  }

  const data = parsed.data;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        name: user.fullName === "New user" ? data.companyName : user.fullName,
      },
    }),
    prisma.companyProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        companyName: data.companyName,
        industries: data.industries,
        // Prisma enum arrays require an explicit cast at runtime.
        provinces: data.provinces as unknown as never,
        sizeBucket: data.sizeBucket,
        bbbeeLevel: data.bbbeeLevel ?? null,
        cidbGrades: data.cidbGrades,
        services: data.services,
        keywords: data.keywords,
      },
      update: {
        companyName: data.companyName,
        industries: data.industries,
        provinces: data.provinces as unknown as never,
        sizeBucket: data.sizeBucket,
        bbbeeLevel: data.bbbeeLevel ?? null,
        cidbGrades: data.cidbGrades,
        services: data.services,
        keywords: data.keywords,
      },
    }),
    prisma.notificationPreference.upsert({
      where: { userId: user.id },
      create: { userId: user.id, prefs: defaultPrefs() },
      update: {},
    }),
  ]);

  revalidatePath("/app", "layout");
  revalidatePath("/onboarding");
  redirect("/app?onboarded=1");
}

function getAll(fd: FormData, key: string): string[] {
  return fd.getAll(key).map(String).filter(Boolean);
}

function splitCsv(s: string): string[] {
  return s
    .split(/[,\n]/)
    .map((v) => v.trim())
    .filter(Boolean)
    .slice(0, 30);
}

function defaultPrefs() {
  return {
    NEW_MATCH: { EMAIL: true, IN_APP: true, SMS: false },
    BRIEFING_REMINDER: { EMAIL: true, IN_APP: true, SMS: false },
    CLOSING_REMINDER: { EMAIL: true, IN_APP: true, SMS: false },
    WEEKLY_DIGEST: { EMAIL: true, IN_APP: false, SMS: false },
    WATCHLIST_STATUS_CHANGE: { EMAIL: false, IN_APP: true, SMS: false },
  };
}
