import { PRIVATE_PATH_PATTERN } from "@/lib/private-areas";
import { googleAccess } from "./google-auth";

/**
 * Google Analytics (GA4), read only: where visitors come from and which of
 * those places bring enquiries.
 */
export interface Visits {
  now: { visits: number; enquiries: number };
  before: { visits: number; enquiries: number };
  /** Google's name for the source: "Organic Search", "Paid Search", "Direct"… */
  channels: { label: string; visits: number; enquiries: number }[];
  /** Where people who found us in Google's results arrived. */
  searchPages: { page: string; visits: number; stayed: number }[];
  /** The pages most people opened, wherever they came from. Missing from reports saved before 31 Dec 2026. */
  topPages?: { page: string; people: number; views: number }[];
}

/** The event the enquiry form sends, marked as a key event in GA4. */
const ENQUIRY_EVENT = "enrollment_submit";

interface Report {
  dimensionHeaders?: { name: string }[];
  metricHeaders?: { name: string }[];
  rows?: { dimensionValues?: { value?: string }[]; metricValues?: { value?: string }[] }[];
}

/** Rows as plain objects, by the names in the answer rather than by position. */
function table({ dimensionHeaders = [], metricHeaders = [], rows = [] }: Report) {
  return rows.map((row) => ({
    text: Object.fromEntries(dimensionHeaders.map((h, i) => [h.name, row.dimensionValues?.[i]?.value ?? ""])),
    number: Object.fromEntries(metricHeaders.map((h, i) => [h.name, Number(row.metricValues?.[i]?.value ?? 0)])),
  }));
}

const only = (fieldName: string, value: string) => ({
  filter: { fieldName, stringFilter: { matchType: "EXACT", value } },
});

/**
 * Leaves out the signed-in areas. The tag no longer counts them, but Google
 * keeps what it counted before, and it would look as if visitors had vanished.
 */
const publicOnly = (fieldName: "landingPage" | "pagePath") => ({
  notExpression: {
    filter: { fieldName, stringFilter: { matchType: "PARTIAL_REGEXP", value: PRIVATE_PATH_PATTERN } },
  },
});

export async function readVisits(): Promise<Visits> {
  const { token, property } = await googleAccess("visits");
  const now = { name: "now", startDate: "28daysAgo", endDate: "yesterday" };
  const before = { name: "before", startDate: "56daysAgo", endDate: "29daysAgo" };
  const channel = "sessionDefaultChannelGroup";

  const response = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/${property}:batchRunReports`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        requests: [
          {
            dateRanges: [now, before],
            dimensions: [{ name: channel }],
            metrics: [{ name: "sessions" }],
            dimensionFilter: publicOnly("landingPage"),
          },
          {
            dateRanges: [now, before],
            dimensions: [{ name: channel }],
            metrics: [{ name: "eventCount" }],
            dimensionFilter: only("eventName", ENQUIRY_EVENT),
          },
          {
            dateRanges: [now],
            dimensions: [{ name: "landingPage" }],
            metrics: [{ name: "sessions" }, { name: "engagedSessions" }],
            dimensionFilter: only(channel, "Organic Search"),
            orderBys: [{ desc: true, metric: { metricName: "sessions" } }],
            limit: "10",
          },
          {
            dateRanges: [now],
            dimensions: [{ name: "pagePath" }],
            metrics: [{ name: "activeUsers" }, { name: "screenPageViews" }],
            dimensionFilter: publicOnly("pagePath"),
            orderBys: [{ desc: true, metric: { metricName: "activeUsers" } }],
            limit: "15",
          },
        ],
      }),
    }
  );
  if (!response.ok) {
    throw new Error(`Google Analytics returned HTTP ${response.status}. ${(await response.text()).slice(0, 300)}`);
  }

  const { reports = [] } = (await response.json()) as { reports?: Report[] };
  if (reports.length !== 4) throw new Error(`Google Analytics sent ${reports.length} reports instead of 4`);
  const [sessions, enquiries, pages, topPages] = reports.map(table);

  const total = (rows: ReturnType<typeof table>, range: string, metric: string) =>
    rows.filter((r) => r.text.dateRange === range).reduce((sum, r) => sum + r.number[metric], 0);
  const enquiriesFrom = (label: string) =>
    enquiries.find((r) => r.text.dateRange === "now" && r.text[channel] === label)?.number.eventCount ?? 0;

  return {
    now: { visits: total(sessions, "now", "sessions"), enquiries: total(enquiries, "now", "eventCount") },
    before: { visits: total(sessions, "before", "sessions"), enquiries: total(enquiries, "before", "eventCount") },
    channels: sessions
      .filter((r) => r.text.dateRange === "now")
      .map((r) => ({ label: r.text[channel], visits: r.number.sessions, enquiries: enquiriesFrom(r.text[channel]) }))
      .sort((a, b) => b.visits - a.visits),
    searchPages: pages.map((r) => ({
      page: r.text.landingPage,
      visits: r.number.sessions,
      stayed: r.number.engagedSessions,
    })),
    topPages: topPages.map((r) => ({
      page: r.text.pagePath,
      people: r.number.activeUsers,
      views: r.number.screenPageViews,
    })),
  };
}
