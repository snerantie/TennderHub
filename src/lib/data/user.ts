/**
 * @deprecated
 *
 * These mock objects were used in the pre-auth demo. Real user data now comes
 * from `src/lib/current-user.ts` (`getCurrentUser`, `requireUser`,
 * `requireUserWithProfile`). This module is kept only as a fallback profile
 * shape for pages that haven't been migrated yet — remove once every
 * consumer is updated.
 *
 * Watchlist data now lives in Postgres — see `src/lib/watchlist-actions.ts`.
 */

import type { CompanyProfile, User, WatchlistItem } from "../types";

/**
 * Default profile used when a signed-in user hasn't completed onboarding.
 * Fields are neutral so match scores land in a "cold-start" range.
 */
export const defaultProfile: CompanyProfile = {
  companyName: "Your company",
  industries: [],
  provinces: [],
  sizeBucket: "1-10",
  cidbGrades: [],
  services: [],
  keywords: [],
};

/**
 * Empty user used for demo pages that haven't been migrated to real auth yet.
 * DO NOT rely on this for any authenticated flow — use getCurrentUser().
 */
export const emptyUser: User = {
  id: "u-empty",
  fullName: "New user",
  email: "",
  role: "OWNER",
  plan: "FREE",
  profile: defaultProfile,
};

/**
 * Empty starting watchlist. Real data comes from prisma.watchlistItem.
 */
export const demoWatchlist: WatchlistItem[] = [];
