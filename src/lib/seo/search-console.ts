import { googleAccess } from "./google-auth";

/**
 * Google Search Console, read only: what people searched, where we ranked.
 * Connected on Admin → Growth, see google-auth.ts.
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
  const { token, property } = await googleAccess("search");
  const endpoint = `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}/searchAnalytics/query`;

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
      throw new Error(`Search Console returned HTTP ${response.status}. ${(await response.text()).slice(0, 300)}`);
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
