import { createSign } from "node:crypto";
import { SITE_URL } from "@/lib/site-config";

/**
 * Google Search Console, read only: what people searched, where we ranked.
 *
 * Signs in as a Google service account. The academy adds that account's email
 * as a "Restricted" user in Search Console, so it can read and nothing else.
 * Setup: docs/growth/access-guide.md.
 */
export interface SearchRow {
  /** The query, page or country, depending on what was asked for. */
  key: string;
  clicks: number;
  impressions: number;
  /** 0 to 1. */
  ctr: number;
  position: number;
}

export function searchConsoleConfigured(): boolean {
  return Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim());
}

/** "sc-domain:…" covers the whole domain; a URL covers one address only. */
function property(): string {
  return process.env.GOOGLE_SEARCH_CONSOLE_PROPERTY?.trim() || `sc-domain:${new URL(SITE_URL).hostname}`;
}

function serviceAccount(): { client_email: string; private_key: string } {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
  if (!raw) throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON is not set");
  // Accepts the downloaded file as it is, or base64 of it: some dashboards
  // damage the line breaks inside the private key.
  const text = raw.startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
  let parsed: { client_email?: string; private_key?: string };
  try {
    parsed = JSON.parse(text);
  } catch {
    // The parser's own message would quote the key, and this ends up in logs.
    throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON is not valid JSON");
  }
  if (!parsed.client_email || !parsed.private_key) {
    throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON has no client_email or private_key");
  }
  return {
    client_email: parsed.client_email,
    private_key: parsed.private_key.replace(/\\n/g, "\n"),
  };
}

async function accessToken(): Promise<string> {
  const { client_email, private_key } = serviceAccount();
  const now = Math.floor(Date.now() / 1000);
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
    iss: client_email,
    scope: "https://www.googleapis.com/auth/webmasters.readonly",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = createSign("RSA-SHA256").update(unsigned).sign(private_key, "base64url");

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${signature}`,
    }).toString(),
  });
  if (!response.ok) {
    throw new Error(`Google refused the sign-in (HTTP ${response.status}): ${(await response.text()).slice(0, 300)}`);
  }
  return ((await response.json()) as { access_token: string }).access_token;
}

export interface SearchPeriod {
  start: string;
  end: string;
}

/** The last 28 full days Google has, and the 28 before. Its data is ~3 days late. */
export function reportPeriods(today = new Date()): { current: SearchPeriod; previous: SearchPeriod } {
  const day = (daysAgo: number) =>
    new Date(today.getTime() - daysAgo * 86_400_000).toISOString().slice(0, 10);
  return {
    current: { start: day(30), end: day(3) },
    previous: { start: day(58), end: day(31) },
  };
}

export async function openSearchConsole() {
  const token = await accessToken();
  const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property())}/searchAnalytics/query`;

  /** `by: null` gives one row with the totals. */
  return async function query(
    period: SearchPeriod,
    by: "query" | "page" | "country" | null,
    limit = 250
  ): Promise<SearchRow[]> {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        startDate: period.start,
        endDate: period.end,
        ...(by ? { dimensions: [by] } : {}),
        rowLimit: limit,
      }),
    });
    if (!response.ok) {
      const hint =
        response.status === 403
          ? " Add the service account's email as a user in Search Console, and check GOOGLE_SEARCH_CONSOLE_PROPERTY."
          : "";
      throw new Error(`Search Console returned HTTP ${response.status}.${hint} ${(await response.text()).slice(0, 300)}`);
    }
    const { rows = [] } = (await response.json()) as { rows?: (Omit<SearchRow, "key"> & { keys?: string[] })[] };
    return rows.map(({ keys, clicks, impressions, ctr, position }) => ({
      key: keys?.[0] ?? "",
      clicks,
      impressions,
      ctr,
      position,
    }));
  };
}
