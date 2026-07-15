import { PrismaClient } from "@prisma/client";

/**
 * Prisma client singleton.
 *
 * Vercel runs each request in a serverless function; without a singleton we'd
 * exhaust Postgres connections. This global-caching pattern is the pattern
 * recommended in Prisma's docs.
 */

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
