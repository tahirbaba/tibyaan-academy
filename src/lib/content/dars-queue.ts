import { desc } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { dailyDars } from "@/lib/db/schema";

export const DARS_CATEGORIES = ["quran", "hadith", "fiqh", "seerah", "dua"] as const;
export type DarsCategory = (typeof DARS_CATEGORIES)[number];

/**
 * Two lessons are written a week and each waits for a person. When this many
 * are already waiting, writing more only spends money.
 */
export const MAX_WAITING_DARS = 4;

export type NextDarsJob =
  | { kind: "write"; category: DarsCategory; writtenTitles: string[] }
  | { kind: "wait"; reason: string };

/**
 * What the next lesson should be about.
 *
 * The category is the one that has gone longest without a new lesson. It used
 * to be picked by the day of the year, which only visits all five when the job
 * runs every day. The titles go to the writer because it used to choose blind:
 * by October the site had four lessons on Surah Al-Asr and three asking the
 * same question about socks, all competing for one place in Google.
 */
export async function nextDarsJob(): Promise<NextDarsJob> {
  const lessons = await getDb()
    .select({ category: dailyDars.category, title: dailyDars.titleEn, status: dailyDars.status })
    .from(dailyDars)
    .orderBy(desc(dailyDars.createdAt));

  const waiting = lessons.filter((l) => l.status === "pending_review").length;
  if (waiting >= MAX_WAITING_DARS) {
    return { kind: "wait", reason: `${waiting} lessons are waiting for review. Approve or reject some first.` };
  }

  // Newest first, so a higher index means longer ago; -1 means never.
  const lastSeen = (c: DarsCategory) => {
    const i = lessons.findIndex((l) => l.category === c);
    return i === -1 ? Infinity : i;
  };
  const category = [...DARS_CATEGORIES].sort((a, b) => lastSeen(b) - lastSeen(a))[0];

  // Rejected ones count too: a topic turned down should not come straight back.
  return { kind: "write", category, writtenTitles: lessons.flatMap((l) => (l.title ? [l.title] : [])) };
}
