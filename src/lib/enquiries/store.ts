import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { sendFailureAlert } from "@/lib/alerts";
import type { Attribution } from "@/lib/attribution";

export interface Enquiry {
  name: string;
  email: string;
  whatsapp: string;
  country: string;
  course: string;
  plan: string;
  message: string | null;
  locale: string;
}

export interface StoredEnquiry extends Enquiry {
  id: string;
  status: string;
  created_at: string;
  attribution: Attribution | null;
}

/**
 * `attribution` can be missing until docs/migration-enquiry-attribution.sql has
 * run. An enquiry must never be lost for that, so both queries fall back to the
 * columns that have always existed — and say so, once per process.
 * Any other database error is thrown. See docs/schema-and-migrations.md.
 */
function attributionColumnMissing(error: unknown): boolean {
  const cause = ((error as { cause?: unknown })?.cause ?? error) as {
    code?: string;
    message?: string;
  };
  return cause?.code === "42703" && String(cause.message).includes("attribution");
}

let missingColumnAlerted = false;

async function alertMissingColumn(error: unknown): Promise<void> {
  if (missingColumnAlerted) return;
  missingColumnAlerted = true;
  await sendFailureAlert({
    source: "enrollment_requests schema",
    summary:
      "Enquiries are being saved WITHOUT their ad source — run docs/migration-enquiry-attribution.sql",
    error,
  });
}

export async function saveEnquiry(e: Enquiry, attribution: Attribution | null): Promise<void> {
  const db = getDb();
  try {
    await db.execute(sql`
      INSERT INTO enrollment_requests
        (name, email, whatsapp, country, course, plan, message, locale, status, created_at, attribution)
      VALUES
        (${e.name}, ${e.email}, ${e.whatsapp}, ${e.country}, ${e.course}, ${e.plan}, ${e.message},
         ${e.locale}, 'pending', NOW(), ${attribution ? JSON.stringify(attribution) : null}::jsonb)
    `);
  } catch (error) {
    if (!attributionColumnMissing(error)) throw error;
    await db.execute(sql`
      INSERT INTO enrollment_requests
        (name, email, whatsapp, country, course, plan, message, locale, status, created_at)
      VALUES
        (${e.name}, ${e.email}, ${e.whatsapp}, ${e.country}, ${e.course}, ${e.plan}, ${e.message},
         ${e.locale}, 'pending', NOW())
    `);
    await alertMissingColumn(error);
  }
}

export async function enquiriesInLastHour(): Promise<number> {
  const { rows } = await getDb().execute(sql`
    SELECT count(*)::int AS n FROM enrollment_requests
    WHERE created_at > now() - interval '1 hour'
  `);
  return Number((rows[0] as { n: number }).n);
}

export async function listEnquiries(limit: number): Promise<StoredEnquiry[]> {
  const db = getDb();
  try {
    const { rows } = await db.execute(sql`
      SELECT id, name, email, whatsapp, country, course, plan, message, locale, status,
             created_at, attribution
      FROM enrollment_requests ORDER BY created_at DESC LIMIT ${limit}
    `);
    return rows as unknown as StoredEnquiry[];
  } catch (error) {
    if (!attributionColumnMissing(error)) throw error;
    await alertMissingColumn(error);
    const { rows } = await db.execute(sql`
      SELECT id, name, email, whatsapp, country, course, plan, message, locale, status,
             created_at, NULL AS attribution
      FROM enrollment_requests ORDER BY created_at DESC LIMIT ${limit}
    `);
    return rows as unknown as StoredEnquiry[];
  }
}
