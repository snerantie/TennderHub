"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/current-user";
import { prisma } from "@/lib/db";

const statusSchema = z.enum([
  "INTERESTED",
  "ASSESSING",
  "BIDDING",
  "SUBMITTED",
  "AWARDED",
  "LOST",
  "WITHDRAWN",
]);

export async function saveTender(input: {
  tenderId: string;
  status?: z.infer<typeof statusSchema>;
  note?: string;
}) {
  const user = await requireUser();
  const status = statusSchema.parse(input.status ?? "INTERESTED");

  const item = await prisma.watchlistItem.upsert({
    where: { userId_tenderId: { userId: user.id, tenderId: input.tenderId } },
    create: { userId: user.id, tenderId: input.tenderId, status },
    update: { status },
  });

  if (input.note?.trim()) {
    await prisma.watchlistNote.create({
      data: {
        watchlistItemId: item.id,
        authorId: user.id,
        bodyMarkdown: input.note.trim(),
      },
    });
  }

  revalidatePath("/app");
  revalidatePath("/app/watchlist");
  revalidatePath(`/app/tenders/${input.tenderId}`);
  return { ok: true, id: item.id };
}

export async function updateWatchlistStatus(input: {
  tenderId: string;
  status: z.infer<typeof statusSchema>;
  bidValueCents?: number;
}) {
  const user = await requireUser();
  const status = statusSchema.parse(input.status);

  await prisma.watchlistItem.update({
    where: { userId_tenderId: { userId: user.id, tenderId: input.tenderId } },
    data: {
      status,
      bidValueCents: input.bidValueCents
        ? BigInt(input.bidValueCents)
        : undefined,
    },
  });

  revalidatePath("/app/watchlist");
  return { ok: true };
}

export async function removeFromWatchlist(tenderId: string) {
  const user = await requireUser();
  await prisma.watchlistItem.delete({
    where: { userId_tenderId: { userId: user.id, tenderId } },
  });
  revalidatePath("/app/watchlist");
  revalidatePath(`/app/tenders/${tenderId}`);
  return { ok: true };
}

/**
 * Server-side loader — returns the current user's watchlist joined against
 * the (temporarily) static tender seed data. Once PR 2 lands, this joins
 * against prisma.tender instead.
 */
export async function getWatchlistWithTenders() {
  const user = await requireUser();
  const items = await prisma.watchlistItem.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    include: {
      notes: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  // Join with the seed tender catalogue in-memory. Safe because the tender
  // seed data is small and static; replaced with a DB join in PR 2.
  const { getTender } = await import("@/lib/data/tenders");

  return items
    .map((item) => {
      const tender = getTender(item.tenderId);
      if (!tender) return null;
      return {
        tenderId: item.tenderId,
        status: item.status as
          | "INTERESTED"
          | "ASSESSING"
          | "BIDDING"
          | "SUBMITTED"
          | "AWARDED"
          | "LOST"
          | "WITHDRAWN",
        bidValueCents: item.bidValueCents
          ? Number(item.bidValueCents)
          : undefined,
        note: item.notes[0]?.bodyMarkdown,
        updatedAt: item.updatedAt.toISOString(),
        tender,
      };
    })
    .filter(<T,>(x: T | null): x is T => x !== null);
}
