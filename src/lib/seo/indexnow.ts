import { SITE_URL } from "@/lib/site-config";

/**
 * Tells Bing and the other IndexNow search engines about a new page at once.
 * Google does not take part; it finds new pages through the sitemap.
 *
 * The key is not a secret. It has to be readable at the address below, which is
 * how the engines check that the request came from this site.
 */
const KEY = "87e2ad9fafaa3d7c34da41e03b034a31";

export type IndexNowResult =
  | { status: "sent" }
  /** Previews and local runs must not announce pages that are not public. */
  | { status: "not_production" }
  | { status: "failed"; reason: string };

export async function announcePages(urls: string[]): Promise<IndexNowResult> {
  if (process.env.VERCEL_ENV !== "production") return { status: "not_production" };
  try {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(SITE_URL).host,
        key: KEY,
        keyLocation: `${SITE_URL}/${KEY}.txt`,
        urlList: urls,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return { status: "sent" };
    return { status: "failed", reason: `HTTP ${response.status}: ${(await response.text()).slice(0, 200)}` };
  } catch (error) {
    return { status: "failed", reason: error instanceof Error ? error.message : String(error) };
  }
}
