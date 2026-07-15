/**
 * Route protection middleware.
 *
 * Uses only the edge-safe auth config so this stays lean and fast.
 * The `authorized` callback in `auth.config.ts` does the actual gating.
 */

import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  // Match all paths except:
  //  - _next static assets
  //  - api/auth (Auth.js handlers themselves)
  //  - files with extensions (images, favicons, etc.)
  matcher: [
    "/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
