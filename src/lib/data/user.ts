import type { User, WatchlistItem } from "../types";

/**
 * Demo user representing the primary persona (Thabo — solo IT consultant).
 * In production, the current user is loaded from Auth.js session.
 */
export const demoUser: User = {
  id: "u-demo",
  fullName: "Thabo Mokoena",
  email: "thabo@northstarcloud.co.za",
  role: "OWNER",
  plan: "PROFESSIONAL",
  profile: {
    companyName: "Northstar Cloud Consulting",
    industries: ["it.cloud", "it.consulting", "it.security"],
    provinces: ["GT", "NATIONAL"],
    sizeBucket: "1-10",
    bbbeeLevel: 1,
    cidbGrades: [],
    services: [
      "AWS migration",
      "Azure landing zones",
      "Cloud security",
      "Kubernetes",
      "DevOps",
      "SOC-as-a-Service",
    ],
    keywords: [
      "cloud",
      "aws",
      "azure",
      "migration",
      "cybersecurity",
      "soc",
      "devops",
      "kubernetes",
    ],
  },
};

/**
 * Pre-populated watchlist so the demo shows a real pipeline immediately.
 */
export const demoWatchlist: WatchlistItem[] = [
  {
    tenderId: "t-001",
    status: "BIDDING",
    bidValueCents: 380_000_000,
    note: "Attending Wits briefing on 22 July. Lerato to prep exec summary.",
    updatedAt: "2026-07-11T09:00:00Z",
  },
  {
    tenderId: "t-003",
    status: "ASSESSING",
    note: "Big one — need to check OT/ICS credentials.",
    updatedAt: "2026-07-10T14:00:00Z",
  },
  {
    tenderId: "t-010",
    status: "INTERESTED",
    updatedAt: "2026-07-09T08:20:00Z",
  },
  {
    tenderId: "t-016",
    status: "ASSESSING",
    note: "SARS mobile — great fit for our React Native team.",
    updatedAt: "2026-07-10T18:00:00Z",
  },
  {
    tenderId: "t-019",
    status: "BIDDING",
    bidValueCents: 410_000_000,
    note: "UJ Wi-Fi 7 — partnering with Aruba distributor.",
    updatedAt: "2026-07-11T11:30:00Z",
  },
  {
    tenderId: "t-007",
    status: "SUBMITTED",
    bidValueCents: 985_000_000,
    note: "UCT HPC — submitted 8 July. Award decision expected end of July.",
    updatedAt: "2026-07-08T15:00:00Z",
  },
];
