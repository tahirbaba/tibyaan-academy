import { createSign } from "node:crypto";

/**
 * Signs in to Google as the academy's service account: one key, used to read
 * Search Console and Analytics. It can do nothing the owner has not granted to
 * its email address. Setup: docs/growth/access-guide.md.
 */
export function googleConfigured(): boolean {
  return Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim());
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

/** A token for one read-only scope, such as "webmasters.readonly". */
export async function googleToken(scope: string): Promise<string> {
  const { client_email, private_key } = serviceAccount();
  const now = Math.floor(Date.now() / 1000);
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
    iss: client_email,
    scope: `https://www.googleapis.com/auth/${scope}`,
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
