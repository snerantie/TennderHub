/**
 * Full Auth.js v5 setup.
 *
 * This file imports Prisma and Resend and is therefore NOT edge-safe.
 * Only import from here inside route handlers and server components /
 * server actions — never from middleware.
 */

import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import Resend from "next-auth/providers/resend";

import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/db";
import { env, features } from "@/env";

/**
 * Providers are added dynamically so a dev instance without RESEND_API_KEY
 * or Google credentials still boots without crashing.
 */
const providers: NextAuthConfig["providers"] = [];

if (features.emailAuth) {
  providers.push(
    Resend({
      apiKey: env.RESEND_API_KEY!,
      from: env.EMAIL_FROM,
    })
  );
}

if (features.googleAuth) {
  providers.push(
    Google({
      clientId: env.GOOGLE_CLIENT_ID!,
      clientSecret: env.GOOGLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    })
  );
}

if (features.devAuthBypass) {
  /**
   * DEV ONLY — password-less sign-in with just an email.
   * Creates the user if they don't exist yet.
   * Never enabled in production (guarded in env.ts).
   */
  providers.push(
    Credentials({
      id: "dev-bypass",
      name: "Development bypass",
      credentials: {
        email: { label: "Email", type: "email" },
      },
      authorize: async (raw) => {
        const email = String(raw?.email ?? "")
          .trim()
          .toLowerCase();
        if (!email || !email.includes("@")) return null;

        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
          return {
            id: existing.id,
            email: existing.email,
            name: existing.name,
            image: existing.image,
          };
        }

        const created = await prisma.user.create({
          data: {
            email,
            emailVerified: new Date(),
            name: email.split("@")[0],
          },
        });
        return {
          id: created.id,
          email: created.email,
          name: created.name,
          image: created.image,
        };
      },
    })
  );
}

// Import here so we can spread it below; keeps auth.config.ts edge-safe.
import type { NextAuthConfig } from "next-auth";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  providers,
  secret: env.NEXTAUTH_SECRET,
  trustHost: true,
});
