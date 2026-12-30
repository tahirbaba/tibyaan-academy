import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { adminSettings } from "@/lib/db/schema";
import { SITE_URL } from "@/lib/site-config";

/**
 * Read-only access to the academy's Search Console and Analytics, given once by
 * signing in with Google on Admin → Growth. Setup: docs/growth/access-guide.md.
 *
 * Not a service account: since April 2026 Google answers "email not found" when
 * a new one is added as a user of either.
 *
 * The two may belong to different Google accounts. Each is kept by itself, so
 * signing in a second time adds what is missing and leaves the other alone.
 */
export const GOOGLE_SERVICES = {
  search: { name: "Search Console", scope: "https://www.googleapis.com/auth/webmasters.readonly", find: findSite },
  visits: { name: "Google Analytics", scope: "https://www.googleapis.com/auth/analytics.readonly", find: findAnalytics },
} as const;

export type GoogleService = keyof typeof GOOGLE_SERVICES;
const SERVICES = Object.keys(GOOGLE_SERVICES) as GoogleService[];

interface Access {
  /** "sc-domain:…" or an address for Search Console, "properties/123" for Analytics. */
  property: string;
  /** Google's refresh token, encrypted. */
  token: string;
  since: string;
}

type Stored = Partial<Record<GoogleService, Access>> & {
  /** Why something is still missing after the last sign-in. */
  problems?: string[];
};

const SETTING = "growth_google";
export const GOOGLE_CALLBACK = `${SITE_URL}/api/admin/growth/google/callback`;

function client() {
  const id = process.env.GOOGLE_OAUTH_CLIENT_ID?.trim();
  const secret = process.env.GOOGLE_OAUTH_CLIENT_SECRET?.trim();
  return id && secret ? { id, secret } : null;
}

function requireClient() {
  const found = client();
  if (!found) throw new Error("GOOGLE_OAUTH_CLIENT_ID and GOOGLE_OAUTH_CLIENT_SECRET are not set");
  return found;
}

/** So that a copy of the database alone does not open the academy's Google data. */
const cipherKey = () => createHash("sha256").update(`growth-google:${requireClient().secret}`).digest();

function encrypt(text: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", cipherKey(), iv);
  const body = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url");
}

function decrypt(sealed: string): string {
  const raw = Buffer.from(sealed, "base64url");
  const decipher = createDecipheriv("aes-256-gcm", cipherKey(), raw.subarray(0, 12));
  decipher.setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
}

async function stored(): Promise<Stored> {
  const [row] = await getDb()
    .select({ value: adminSettings.value })
    .from(adminSettings)
    .where(eq(adminSettings.key, SETTING))
    .limit(1);
  return row ? (JSON.parse(row.value) as Stored) : {};
}

/** For the Growth page and the report: what is connected. Never the token. */
export async function googleStatus() {
  const { search, visits, problems = [] } = await stored();
  return {
    canSignIn: client() !== null,
    search: search?.property ?? null,
    visits: visits?.property ?? null,
    problems,
  };
}

/** Google's page where the owner agrees. `state` comes back unchanged. */
export function googleSignInUrl(state: string): string {
  return `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
    client_id: requireClient().id,
    redirect_uri: GOOGLE_CALLBACK,
    response_type: "code",
    scope: SERVICES.map((s) => GOOGLE_SERVICES[s].scope).join(" "),
    // Both are needed to get a refresh token, which the weekly report lives on.
    access_type: "offline",
    prompt: "consent select_account",
    state,
  })}`;
}

interface TokenReply {
  access_token: string;
  refresh_token?: string;
  scope?: string;
}

async function askForToken(params: Record<string, string>): Promise<TokenReply> {
  const { id, secret } = requireClient();
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: id, client_secret: secret, ...params }).toString(),
  });
  if (!response.ok) {
    throw new Error(`Google refused the sign-in (HTTP ${response.status}): ${(await response.text()).slice(0, 300)}`);
  }
  return (await response.json()) as TokenReply;
}

async function readGoogle<T>(url: string, token: string): Promise<T> {
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) {
    // Google's own words name the API to switch on, with its address.
    const { error } = (await response.json().catch(() => ({}))) as { error?: { message?: string } };
    throw new Error(error?.message ?? `HTTP ${response.status}`);
  }
  return (await response.json()) as T;
}

/** The whole domain when it is there, otherwise the entry for our address. */
async function findSite(token: string): Promise<string> {
  const host = new URL(SITE_URL).hostname;
  const { siteEntry = [] } = await readGoogle<{ siteEntry?: { siteUrl: string; permissionLevel: string }[] }>(
    "https://searchconsole.googleapis.com/webmasters/v3/sites",
    token
  );
  const readable = siteEntry.filter((s) => !/unverified/i.test(s.permissionLevel)).map((s) => s.siteUrl);
  const found = [`sc-domain:${host}`, `${SITE_URL}/`].find((s) => readable.includes(s));
  if (!found) throw new Error(`this Google account has no access to ${host} there`);
  return found;
}

/** The property that receives this site's visits, known by its G- number. */
async function findAnalytics(token: string): Promise<string> {
  const api = "https://analyticsadmin.googleapis.com/v1beta";
  const measurementId = process.env.NEXT_PUBLIC_GA_ID?.trim();
  if (!measurementId) throw new Error("NEXT_PUBLIC_GA_ID is not set");

  const { accountSummaries = [] } = await readGoogle<{
    accountSummaries?: { propertySummaries?: { property: string }[] }[];
  }>(`${api}/accountSummaries?pageSize=200`, token);
  const properties = accountSummaries.flatMap((a) => a.propertySummaries ?? []).map((p) => p.property);

  const matches = await Promise.all(
    properties.map(async (property) => {
      const { dataStreams = [] } = await readGoogle<{
        dataStreams?: { webStreamData?: { measurementId?: string } }[];
      }>(`${api}/${property}/dataStreams`, token);
      return dataStreams.some((d) => d.webStreamData?.measurementId === measurementId);
    })
  );
  const found = properties[matches.indexOf(true)];
  if (!found) throw new Error(`this Google account has no access to ${measurementId} there`);
  return found;
}

/** After the owner agreed: finds our properties and keeps the access. */
export async function finishGoogleSignIn(code: string, adminId: string): Promise<void> {
  const access: Stored = await stored();
  const problems: string[] = [];
  try {
    const reply = await askForToken({ grant_type: "authorization_code", code, redirect_uri: GOOGLE_CALLBACK });
    if (!reply.refresh_token) throw new Error("Google sent no lasting access. Connect again.");
    const token = encrypt(reply.refresh_token);
    const granted = reply.scope?.split(" ") ?? [];

    await Promise.all(
      SERVICES.map(async (service) => {
        const { name, scope, find } = GOOGLE_SERVICES[service];
        try {
          if (!granted.includes(scope)) throw new Error("its box was not ticked on Google's page");
          access[service] = { property: await find(reply.access_token), token, since: new Date().toISOString() };
        } catch (error) {
          // An earlier sign-in may already cover it.
          if (!access[service]) problems.push(`${name}: ${(error as Error).message}`);
        }
      })
    );
  } catch (error) {
    problems.push((error as Error).message);
  }

  const row = {
    value: JSON.stringify({ ...access, problems } satisfies Stored),
    updatedAt: new Date(),
    updatedBy: adminId,
  };
  await getDb()
    .insert(adminSettings)
    .values({ key: SETTING, ...row })
    .onConflictDoUpdate({ target: adminSettings.key, set: row });
}

/** A token that works for an hour, and the property to read with it. */
export async function googleAccess(service: GoogleService): Promise<{ token: string; property: string }> {
  const access = (await stored())[service];
  const { name } = GOOGLE_SERVICES[service];
  if (!access) throw new Error(`${name} is not connected`);
  try {
    const { access_token } = await askForToken({ grant_type: "refresh_token", refresh_token: decrypt(access.token) });
    return { token: access_token, property: access.property };
  } catch (error) {
    throw new Error(`No access to ${name}. If this stays, connect it again on Admin, Growth. ${(error as Error).message}`);
  }
}
