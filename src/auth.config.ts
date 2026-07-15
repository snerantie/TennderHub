/**
 * Edge-safe Auth.js configuration.
 *
 * This file is imported by `middleware.ts`, which runs on the Edge runtime.
 * It must NOT import Prisma, Resend, or any Node-only dependency.
 *
 * Heavy providers (email, OAuth callbacks) live in ../auth.ts alongside the
 * Prisma adapter.
 */

import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  trustHost: true,
  pages: {
    signIn: "/login",
    verifyRequest: "/verify-request",
    error: "/login",
    newUser: "/onboarding",
  },
  session: { strategy: "jwt" },
  // Do NOT add providers here that require Node APIs.
  // Providers with edge-only deps can be added; heavy ones live in auth.ts.
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const pathname = nextUrl.pathname;

      const isOnApp = pathname.startsWith("/app");
      const isOnAdmin = pathname.startsWith("/admin");
      const isOnOnboarding = pathname.startsWith("/onboarding");
      const isOnAuth =
        pathname.startsWith("/login") ||
        pathname.startsWith("/verify-request");

      if (isOnApp || isOnAdmin || isOnOnboarding) {
        if (isLoggedIn) return true;
        // Redirect unauthenticated users to /login with a callback URL.
        const cbUrl = new URL(pathname + nextUrl.search, nextUrl.origin);
        return Response.redirect(
          new URL(
            `/login?callbackUrl=${encodeURIComponent(cbUrl.toString())}`,
            nextUrl.origin
          )
        );
      }

      if (isLoggedIn && isOnAuth) {
        return Response.redirect(new URL("/app", nextUrl.origin));
      }

      return true;
    },
    async jwt({ token, user }) {
      // Persist domain fields onto the token so we can read them from
      // Server Components without a DB round-trip on every request.
      if (user) {
        token.id = user.id ?? "";
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
