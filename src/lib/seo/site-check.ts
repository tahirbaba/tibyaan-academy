import { SITE_URL } from "@/lib/site-config";

/**
 * Opens the site's own pages the way Google would and reports what is wrong.
 *
 * Every page in the sitemap promises "this address works and is the original".
 * This checks that promise on a different part of the site each week.
 */
export interface SiteCheck {
  inSitemap: number;
  checked: number;
  problems: { url: string; problem: string }[];
}

const PAGES_PER_RUN = 48;
const AT_ONCE = 6;

const find = (html: string, pattern: RegExp) => html.match(pattern)?.[1]?.trim() ?? "";
const titleOf = (html: string) => find(html, /<title[^>]*>([^<]*)<\/title>/i);
const descriptionOf = (html: string) => find(html, /<meta name="description" content="([^"]*)"/i);

/** What a page currently shows in Google, so an improvement can be suggested. */
export async function searchSnippet(url: string): Promise<{ title: string; description: string }> {
  const response = await openPage(url);
  if (response.status !== 200) throw new Error(`${url} answered HTTP ${response.status}`);
  const html = await response.text();
  return { title: titleOf(html), description: descriptionOf(html) };
}

function openPage(url: string): Promise<Response> {
  return fetch(url, {
    redirect: "manual",
    headers: { "User-Agent": "TibyaanSiteCheck/1.0" },
    signal: AbortSignal.timeout(20_000),
    cache: "no-store",
  });
}

export function pageProblems(url: string, html: string): string[] {
  const problems: string[] = [];

  if (!titleOf(html)) problems.push("no title");
  if (!descriptionOf(html)) problems.push("no description");
  if (/<meta name="robots" content="[^"]*noindex/i.test(html)) problems.push("tells Google not to index it");

  const canonical = find(html, /<link rel="canonical" href="([^"]*)"/i);
  if (!canonical) problems.push("no canonical address");
  else if (canonical !== url) problems.push(`says the original is ${canonical}`);
  return problems;
}

async function checkPage(url: string): Promise<string[]> {
  try {
    const response = await openPage(url);
    if (response.status !== 200) return [`answered HTTP ${response.status}`];
    return pageProblems(url, await response.text());
  } catch (error) {
    return [`did not answer (${error instanceof Error ? error.message : String(error)})`];
  }
}

export async function checkSite(week: number): Promise<SiteCheck> {
  const response = await fetch(`${SITE_URL}/sitemap.xml`, {
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`The sitemap answered HTTP ${response.status}`);
  const urls = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  if (urls.length === 0) throw new Error("The sitemap is empty");

  // Every nth address, starting one further each week, so all get a turn.
  const step = Math.max(1, Math.ceil(urls.length / PAGES_PER_RUN));
  const sample = urls.filter((_, i) => i % step === week % step);

  const problems: SiteCheck["problems"] = [];
  for (let i = 0; i < sample.length; i += AT_ONCE) {
    const batch = sample.slice(i, i + AT_ONCE);
    const results = await Promise.all(batch.map(checkPage));
    results.forEach((found, j) =>
      found.forEach((problem) => problems.push({ url: batch[j], problem }))
    );
  }
  return { inSitemap: urls.length, checked: sample.length, problems };
}
