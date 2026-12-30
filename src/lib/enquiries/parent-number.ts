import type { User } from "@supabase/supabase-js";
import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { studentProfiles } from "@/lib/db/schema";
import { internationalNumber } from "./phone";

/**
 * Signup leaves the parent's WhatsApp number with the login system, because the
 * student has no profile yet. This copies it to the profile, where the admin
 * pages, the parent reports and the family discount look for it. Nothing did
 * before, so the number was asked for and never used.
 *
 * Only an empty field is filled: a number that is already there stays.
 */
export async function saveParentNumber(user: User): Promise<void> {
  const given: unknown = user.user_metadata?.parent_whatsapp;
  if (typeof given !== "string" || !given.trim()) return;

  // Checked again: people can change this field themselves, and signup used to
  // take whatever was typed.
  const number = internationalNumber(given);
  if (!number) {
    console.warn(`[parent number] what user ${user.id} gave at signup is not a phone number, so it was not saved`);
    return;
  }

  await getDb()
    .update(studentProfiles)
    // One spelling per number: the family discount finds brothers and sisters
    // by comparing this text.
    .set({ parentWhatsapp: number.replace(/[^+\d]/g, "") })
    .where(and(eq(studentProfiles.userId, user.id), isNull(studentProfiles.parentWhatsapp)));
}
