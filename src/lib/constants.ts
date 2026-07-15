/**
 * Domain constants. Kept small so they can be imported by both server & client.
 */

export const PROVINCES = [
  { code: "GT", name: "Gauteng" },
  { code: "KZN", name: "KwaZulu-Natal" },
  { code: "WC", name: "Western Cape" },
  { code: "EC", name: "Eastern Cape" },
  { code: "FS", name: "Free State" },
  { code: "LP", name: "Limpopo" },
  { code: "MP", name: "Mpumalanga" },
  { code: "NW", name: "North West" },
  { code: "NC", name: "Northern Cape" },
  { code: "NATIONAL", name: "National" },
] as const;

export type ProvinceCode = (typeof PROVINCES)[number]["code"];

export const provinceName = (code: ProvinceCode) =>
  PROVINCES.find((p) => p.code === code)?.name ?? code;

export const INDUSTRIES = [
  { code: "it.cloud", name: "Cloud & Infrastructure" },
  { code: "it.software", name: "Software Development" },
  { code: "it.security", name: "Cybersecurity" },
  { code: "it.networking", name: "Networking" },
  { code: "it.consulting", name: "IT Consulting" },
  { code: "construction.civil", name: "Civil Construction" },
  { code: "construction.building", name: "Building Construction" },
  { code: "construction.electrical", name: "Electrical" },
  { code: "engineering.mechanical", name: "Mechanical Engineering" },
  { code: "engineering.structural", name: "Structural Engineering" },
  { code: "consulting.management", name: "Management Consulting" },
  { code: "consulting.financial", name: "Financial Consulting" },
  { code: "security.guarding", name: "Security Guarding" },
  { code: "security.systems", name: "Security Systems" },
  { code: "logistics.transport", name: "Transport & Logistics" },
  { code: "logistics.warehousing", name: "Warehousing" },
  { code: "professional.legal", name: "Legal Services" },
  { code: "professional.training", name: "Training & Development" },
  { code: "facilities.cleaning", name: "Cleaning & Facilities" },
  { code: "healthcare.equipment", name: "Healthcare Equipment" },
] as const;

export type IndustryCode = (typeof INDUSTRIES)[number]["code"];

export const industryName = (code: string) =>
  INDUSTRIES.find((i) => i.code === code)?.name ?? code;

export const ORG_KINDS = [
  { code: "government", name: "National Government" },
  { code: "municipality", name: "Municipality" },
  { code: "soe", name: "State-Owned Enterprise" },
  { code: "university", name: "University" },
  { code: "private", name: "Private Sector" },
] as const;

export type OrgKind = (typeof ORG_KINDS)[number]["code"];

export const WATCH_STATUSES = [
  { code: "INTERESTED", name: "Interested", color: "bg-muted" },
  { code: "ASSESSING", name: "Assessing", color: "bg-secondary/20" },
  { code: "BIDDING", name: "Bidding", color: "bg-primary/20" },
  { code: "SUBMITTED", name: "Submitted", color: "bg-warning/20" },
  { code: "AWARDED", name: "Awarded", color: "bg-success/20" },
  { code: "LOST", name: "Lost", color: "bg-destructive/20" },
  { code: "WITHDRAWN", name: "Withdrawn", color: "bg-muted" },
] as const;

export type WatchStatus = (typeof WATCH_STATUSES)[number]["code"];

export const PLANS = [
  { code: "FREE", name: "Free", priceMonthly: 0 },
  { code: "PROFESSIONAL", name: "Professional", priceMonthly: 499 },
  { code: "BUSINESS", name: "Business", priceMonthly: 1499 },
  { code: "ENTERPRISE", name: "Enterprise", priceMonthly: 7500 },
] as const;
