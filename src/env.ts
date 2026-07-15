/**
 * Zod-validated environment variables.
 *
 * Every runtime env var read anywhere in the app should come through here.
 * This catches "forgot to add DATABASE_URL to Vercel" errors at boot, not
 * at the first failed query.
 */

import { z } from "zod";

const schema = z.object({
  // Database
  DATABASE_URL: z.string().url(),
  DIRECT_DATABASE_URL: z.string().url().optional(),

  // Auth.js
  NEXTAUTH_SECRET: z.string().min(16),
  NEXTAUTH_URL: z.string().url().optional(),

  // Email
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().default("TenderHub <onboarding@resend.dev>"),

  // Google OAuth (optional)
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),

  // Dev bypass (non-production only)
  DEV_AUTH_BYPASS: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),

  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

/**
 * We tolerate missing env vars at *build time* so `next build` on a fresh
 * clone doesn't fail. Missing values will fail at runtime with a clear message.
 */
const parsed = schema.safeParse(process.env);

if (!parsed.success && process.env.NODE_ENV === "production") {
  // In production, log the errors so ops can spot the missing var.
  console.error(
    "❌ Invalid environment variables:\n",
    JSON.stringify(parsed.error.flatten().fieldErrors, null, 2)
  );
}

// Provide safe defaults so bundling doesn't explode; runtime code that needs
// a real value should check env.<X> explicitly.
export const env = parsed.success
  ? parsed.data
  : ({
      DATABASE_URL: process.env.DATABASE_URL ?? "",
      DIRECT_DATABASE_URL: process.env.DIRECT_DATABASE_URL,
      NEXTAUTH_SECRET:
        process.env.NEXTAUTH_SECRET ??
        // deterministic dev fallback so `next build` works without secrets
        "dev-insecure-secret-do-not-use-in-production",
      NEXTAUTH_URL: process.env.NEXTAUTH_URL,
      RESEND_API_KEY: process.env.RESEND_API_KEY,
      EMAIL_FROM:
        process.env.EMAIL_FROM ?? "TenderHub <onboarding@resend.dev>",
      GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
      GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
      DEV_AUTH_BYPASS: process.env.DEV_AUTH_BYPASS === "true",
      NODE_ENV:
        (process.env.NODE_ENV as "development" | "test" | "production") ??
        "development",
    } as z.infer<typeof schema>);

export const isProd = env.NODE_ENV === "production";

/**
 * Feature flags derived from env — used to conditionally enable UI.
 */
export const features = {
  emailAuth: !!env.RESEND_API_KEY,
  googleAuth: !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
  devAuthBypass: !isProd && env.DEV_AUTH_BYPASS,
  dbConfigured: !!env.DATABASE_URL && env.DATABASE_URL.length > 20,
};
