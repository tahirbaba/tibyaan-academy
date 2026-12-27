import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Verifies a Standard Webhooks signature (https://www.standardwebhooks.com),
 * the scheme Supabase Auth hooks use. No dependency: it is one HMAC.
 *
 *   secret:     "v1,whsec_<base64 key>" as Supabase shows it (the "v1," and
 *               "whsec_" prefixes are optional here)
 *   signed:     `${webhook-id}.${webhook-timestamp}.${raw body}`
 *   header:     webhook-signature = "v1,<base64 sig>" (space-separated list)
 *
 * Rejects timestamps more than 5 minutes from now, so a captured request
 * cannot be replayed later.
 */
export type WebhookCheck = { ok: true } | { ok: false; reason: string };

const TOLERANCE_SECONDS = 5 * 60;

export function verifyStandardWebhook(
  rawBody: string,
  headers: { id: string | null; timestamp: string | null; signature: string | null },
  secret: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): WebhookCheck {
  const { id, timestamp, signature } = headers;
  if (!id || !timestamp || !signature) return { ok: false, reason: "missing webhook headers" };

  const ts = Number(timestamp);
  if (!Number.isFinite(ts)) return { ok: false, reason: "bad timestamp" };
  if (Math.abs(nowSeconds - ts) > TOLERANCE_SECONDS) return { ok: false, reason: "timestamp outside tolerance" };

  const keyB64 = secret.replace(/^v1,/, "").replace(/^whsec_/, "");
  const key = Buffer.from(keyB64, "base64");
  if (key.length === 0) return { ok: false, reason: "empty secret" };

  const expected = createHmac("sha256", key).update(`${id}.${timestamp}.${rawBody}`).digest();

  for (const part of signature.split(" ")) {
    const [version, sig] = part.split(",", 2);
    if (version !== "v1" || !sig) continue;
    const given = Buffer.from(sig, "base64");
    if (given.length === expected.length && timingSafeEqual(given, expected)) return { ok: true };
  }
  return { ok: false, reason: "signature mismatch" };
}
