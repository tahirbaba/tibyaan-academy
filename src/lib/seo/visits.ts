import { googleConfigured, googleToken } from "./google-auth";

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
}

/** The event the enquiry form sends, marked as a key event in GA4. */
const ENQUIRY_EVENT = "enrollment_submit";

export function visitsConfigured(): boolean {
  return googleConfigured() && Boolean(process.env.GA4_PROPERTY_ID?.trim());
}

function propertyId(): string {
  const id = process.env.GA4_PROPERTY_ID?.trim() ?? "";
  if (!/^\d+$/.test(id)) {
    throw new Error(
      "GA4_PROPERTY_ID must be the numeric Property ID (Admin, Property details), not the G- measurement ID"
    );
  }
  return id;
}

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

export async function readVisits(): Promise<Visits> {
  const property = propertyId();
  const token = await googleToken("analytics.readonly");
  const now = { name: "now", startDate: "28daysAgo", endDate: "yesterday" };
  const before = { name: "before", startDate: "56daysAgo", endDate: "29daysAgo" };
  const channel = "sessionDefaultChannelGroup";

  const response = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${property}:batchRunReports`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        requests: [
          {
            dateRanges: [now, before],
            dimensions: [{ name: channel }],
            metrics: [{ name: "sessions" }],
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
        ],
      }),
    }
  );
  if (!response.ok) {
    const hint =
      response.status === 403
        ? " Enable the Google Analytics Data API, and add the service account's email as a Viewer in GA4."
        : "";
    throw new Error(`Google Analytics returned HTTP ${response.status}.${hint} ${(await response.text()).slice(0, 300)}`);
  }

  const { reports = [] } = (await response.json()) as { reports?: Report[] };
  if (reports.length !== 3) throw new Error(`Google Analytics sent ${reports.length} reports instead of 3`);
  const [sessions, enquiries, pages] = reports.map(table);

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
  };
}
