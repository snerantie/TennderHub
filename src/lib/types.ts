import type { IndustryCode, OrgKind, ProvinceCode, WatchStatus } from "./constants";

export type TenderStatus = "OPEN" | "CLOSED" | "AWARDED" | "CANCELED";

export interface Organization {
  id: string;
  name: string;
  kind: OrgKind;
  province: ProvinceCode;
  logoLetter?: string;
}

export interface TenderDocument {
  label: string;
  filename: string;
  sizeBytes: number;
}

export interface Tender {
  id: string;
  tenderNumber: string;
  title: string;
  organizationId: string;
  province: ProvinceCode;
  city?: string;
  industries: IndustryCode[];
  description: string;
  publishedAt: string; // ISO date
  closesAt: string;
  briefingAt?: string;
  briefingVenue?: string;
  briefingIsCompulsory?: boolean;
  valueMinCents?: number;
  valueMaxCents?: number;
  cidbGradeRequired?: string;
  bbbeeMinLevel?: number;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  officialUrl: string;
  documents: TenderDocument[];
  status: TenderStatus;
}

export interface CompanyProfile {
  companyName: string;
  industries: IndustryCode[];
  provinces: ProvinceCode[];
  sizeBucket: "1-10" | "11-50" | "51-200" | "201-500" | "500+";
  bbbeeLevel?: number;
  cidbGrades: string[];
  services: string[];
  keywords: string[];
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: "OWNER" | "ADMIN" | "MEMBER" | "VIEWER";
  plan: "FREE" | "PROFESSIONAL" | "BUSINESS" | "ENTERPRISE";
  profile: CompanyProfile;
}

export interface WatchlistItem {
  tenderId: string;
  status: WatchStatus;
  bidValueCents?: number;
  note?: string;
  updatedAt: string;
}

export interface MatchScore {
  score: number;
  components: {
    industry: number;
    keyword: number;
    province: number;
    value: number;
    bbbee: number;
    cidb: number;
  };
  rationale: string;
  nextSteps: string[];
}
