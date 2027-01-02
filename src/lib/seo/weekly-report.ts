import { and, count, desc, eq, gte } from "drizzle-orm";
import { orchestrate } from "@/lib/agents/orchestrator";
import { sourceLabel } from "@/lib/attribution";
import { publishedBlogPosts } from "@/lib/content/publication";
import { getDb } from "@/lib/db";
import { agentLogs, blogPosts, dailyDars, reviews, users } from "@/lib/db/schema";
import { enquiryOrigins } from "@/lib/enquiries/store";
import { MAIL_FROM, SITE_URL, SUPPORT_EMAIL } from "@/lib/site-config";
import { cleanSuggestedTopics, type ArticleTopic } from "./article-plan";
import { articlePlanProgress, GROWTH_REPORT, usedArticleSlugs } from "./article-queue";
import { googleStatus } from "./google-auth";
import { findOpportunities, type Opportunities } from "./opportunities";
import {
  openSearchConsole,
  reportPeriods,
  type SearchPeriod,
  type SearchRow,
} from "./search-console";
import { checkSite, searchSnippet, type SiteCheck } from "./site-check";
import { readVisits, type Visits } from "./visits";

/**
 * What happened this week, from the academy's own records and from Google.
 *
 * It replaces a "weekly SEO report" that counted published posts and printed
 * "Status: Active". A part that could not be read is null here and named in
 * `failures`; it is never shown as zero.
 */
export interface GrowthReport {
  createdAt: string;
  search: SearchSummary | "not_connected" | null;
  /** Missing from reports saved before Analytics was read. */
  visits?: Visits | "not_connected" | null;
  enquiries: {
    thisWeek: number;
    weekBefore: number;
    bySource: Tally[];
    byCountry: Tally[];
  } | null;
  signups: { thisWeek: number; weekBefore: number } | null;
  articles: {
    waitingForReview: number;
    /** Missing in reports saved before December 2026. */
    lessonsWaiting?: number;
    reviewsWaiting?: number;
    publishedThisWeek: number;
    planned: number;
    written: number;
  } | null;
  site: SiteCheck | null;
  advice: {
    summary: string;
    actions: string[];
    pageFixes: { page: string; newTitle: string; newDescription: string; why: string }[];
  } | null;
  newTopics: ArticleTopic[];
  failures: string[];
}

export interface SearchSummary {
  period: SearchPeriod;
  now: SearchRow;
  before: SearchRow;
  topQueries: SearchRow[];
  topPages: SearchRow[];
  topCountries: SearchRow[];
  opportunities: Opportunities;
}

export interface Tally {
  label: string;
  count: number;
}

const WEEK = 7 * 86_400_000;
const NOTHING: SearchRow = { key: "", clicks: 0, impressions: 0, ctr: 0, position: 0 };

function tally(labels: string[]): Tally[] {
  const counts = new Map<string, number>();
  for (const label of labels) counts.set(label, (counts.get(label) ?? 0) + 1);
  return [...counts].map(([label, n]) => ({ label, count: n })).sort((a, b) => b.count - a.count);
}

async function readSearch(): Promise<{ summary: SearchSummary; pages: SearchRow[] }> {
  const query = await openSearchConsole();
  const { current, previous } = reportPeriods();
  const [[now = NOTHING], [before = NOTHING], queries, pages, countries] = await Promise.all([
    query(current, null),
    query(previous, null),
    query(current, "query", 1000),
    query(current, "page", 100),
    query(current, "country", 10),
  ]);
  return {
    pages,
    summary: {
      period: current,
      now,
      before,
      topQueries: queries.slice(0, 10),
      topPages: pages.slice(0, 10),
      topCountries: countries,
      opportunities: findOpportunities(queries),
    },
  };
}

async function readEnquiries(): Promise<GrowthReport["enquiries"]> {
  const rows = await enquiryOrigins(14);
  const recent = rows.filter((r) => r.createdAt.getTime() > Date.now() - WEEK);
  return {
    thisWeek: recent.length,
    weekBefore: rows.length - recent.length,
    bySource: tally(recent.map((r) => sourceLabel(r.attribution))),
    byCountry: tally(recent.map((r) => r.country)),
  };
}

async function readSignups(): Promise<GrowthReport["signups"]> {
  const joined = await getDb()
    .select({ createdAt: users.createdAt })
    .from(users)
    .where(and(eq(users.role, "student"), gte(users.createdAt, new Date(Date.now() - 2 * WEEK))));
  const thisWeek = joined.filter((u) => u.createdAt.getTime() > Date.now() - WEEK).length;
  return { thisWeek, weekBefore: joined.length - thisWeek };
}

async function readArticles(): Promise<GrowthReport["articles"]> {
  const db = getDb();
  const [[{ waiting }], [{ lessonsWaiting }], [{ reviewsWaiting }], [{ published }], { planned, written }] = await Promise.all([
    db.select({ waiting: count() }).from(blogPosts).where(eq(blogPosts.status, "pending_review")),
    db.select({ lessonsWaiting: count() }).from(dailyDars).where(eq(dailyDars.status, "pending_review")),
    db
      .select({ reviewsWaiting: count() })
      .from(reviews)
      .where(and(eq(reviews.isApproved, false), eq(reviews.aiModerated, false))),
    db
      .select({ published: count() })
      .from(blogPosts)
      .where(and(publishedBlogPosts(), gte(blogPosts.publishedAt, new Date(Date.now() - WEEK)))),
    articlePlanProgress(),
  ]);
  return { waitingForReview: waiting, lessonsWaiting, reviewsWaiting, publishedThisWeek: published, planned, written };
}

/** Seen often, clicked rarely, with the words Google shows for them today. */
async function weakPages(pages: SearchRow[]) {
  const weak = pages
    .filter((p) => p.impressions >= 30 && p.position <= 15 && p.ctr < 0.015)
    .slice(0, 5);
  return Promise.all(weak.map(async (p) => ({ ...p, ...(await searchSnippet(p.key)) })));
}

export async function buildGrowthReport(): Promise<GrowthReport> {
  const failures: string[] = [];
  const part = async <T>(name: string, read: () => Promise<T>): Promise<T | null> => {
    try {
      return await read();
    } catch (error) {
      failures.push(`${name}: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  };

  const google = await googleStatus();
  const week = Math.floor(Date.now() / WEEK);
  const [search, visits, enquiries, signups, articles, site] = await Promise.all([
    google.search ? part("Search Console", readSearch) : null,
    google.visits ? part("Google Analytics", readVisits) : null,
    part("Enquiries", readEnquiries),
    part("Sign-ups", readSignups),
    part("Articles", readArticles),
    part("Site check", () => checkSite(week)),
  ]);

  let advice: GrowthReport["advice"] = null;
  let newTopics: ArticleTopic[] = [];
  // Without search data there is nothing to analyse, only something to guess.
  if (search) {
    await part("AI review", async () => {
      const result = await orchestrate({
        taskType: "weekly_growth_review",
        input: {
          search: { now: search.summary.now, before: search.summary.before, period: search.summary.period },
          topQueries: search.summary.topQueries,
          topCountries: search.summary.topCountries,
          ...search.summary.opportunities,
          weakPages: await weakPages(search.pages),
          visits,
          enquiries,
          signups,
          articles,
        },
      });
      if (result.status === "error") throw new Error(result.error);
      const { newTopics: suggested, ...rest } = result.output as unknown as NonNullable<
        GrowthReport["advice"]
      > & { newTopics: unknown };
      advice = rest;
      newTopics = cleanSuggestedTopics(suggested, await usedArticleSlugs()).slice(0, 3);
    });
  }

  return {
    createdAt: new Date().toISOString(),
    search: google.search ? (search?.summary ?? null) : "not_connected",
    visits: google.visits ? visits : "not_connected",
    enquiries,
    signups,
    articles,
    site,
    advice,
    newTopics,
    failures,
  };
}

export async function saveGrowthReport(report: GrowthReport, durationMs: number): Promise<void> {
  await getDb().insert(agentLogs).values({
    ...GROWTH_REPORT,
    output: report,
    durationMs,
    status: report.failures.length ? "error" : "success",
    errorMessage: report.failures.join("\n") || null,
  });
}

export async function latestGrowthReport(): Promise<GrowthReport | null> {
  const [row] = await getDb()
    .select({ output: agentLogs.output })
    .from(agentLogs)
    .where(and(eq(agentLogs.agentName, GROWTH_REPORT.agentName), eq(agentLogs.taskType, GROWTH_REPORT.taskType)))
    .orderBy(desc(agentLogs.createdAt))
    .limit(1);
  return (row?.output as GrowthReport | undefined) ?? null;
}

const compare = (now: number, before: number) => `${now} (before: ${before})`;

/** Plain text on purpose: readable on any phone, and nothing in it needs escaping. */
export function reportAsText(r: GrowthReport): string {
  const lines: string[] = [];
  const section = (title: string, body: string[]) => lines.push(title.toUpperCase(), ...body, "");

  if (r.advice) {
    section("This week", [r.advice.summary]);
    if (r.advice.actions.length) section("What to do", r.advice.actions.map((a, i) => `${i + 1}. ${a}`));
  }

  const { search, visits } = r;
  if (search === "not_connected") {
    section("Google search", ["Search Console is not connected yet. See docs/growth/access-guide.md."]);
  } else if (search) {
    section(`Google search, ${search.period.start} to ${search.period.end}`, [
      `Clicks: ${compare(search.now.clicks, search.before.clicks)}`,
      `Times shown: ${compare(search.now.impressions, search.before.impressions)}`,
      ...search.topQueries.slice(0, 5).map((q) => `  ${q.key}: ${q.clicks} clicks, position ${q.position.toFixed(0)}`),
    ]);
  }

  if (visits === "not_connected") {
    section("Visitors", ["Google Analytics is not connected to this report yet. See docs/growth/access-guide.md."]);
  } else if (visits) {
    section("Visitors, last 28 days", [
      `Visits: ${compare(visits.now.visits, visits.before.visits)}`,
      ...visits.channels.slice(0, 6).map((c) => `  ${c.label}: ${c.visits} visits, ${c.enquiries} enquiries`),
    ]);
    if (visits.topPages?.length) {
      section("Pages most people opened, last 28 days", visits.topPages.slice(0, 10).map((p) => `  ${p.page}: ${p.people} people`));
    }
  }

  if (r.enquiries) {
    section("Enquiries, last 7 days", [
      compare(r.enquiries.thisWeek, r.enquiries.weekBefore),
      ...r.enquiries.bySource.map((s) => `  ${s.label}: ${s.count}`),
    ]);
  }
  if (r.signups) section("New student accounts, last 7 days", [compare(r.signups.thisWeek, r.signups.weekBefore)]);
  if (r.articles) {
    section("Waiting for your approval", [
      `Articles: ${r.articles.waitingForReview}`,
      `Dars: ${r.articles.lessonsWaiting ?? 0}`,
      `Student reviews: ${r.articles.reviewsWaiting ?? 0}`,
      `Articles published this week: ${r.articles.publishedThisWeek}`,
    ]);
  }
  if (r.site) {
    section("Site check", [
      `${r.site.checked} of ${r.site.inSitemap} pages checked, ${r.site.problems.length} problems`,
      ...r.site.problems.slice(0, 10).map((p) => `  ${p.url}: ${p.problem}`),
    ]);
  }
  if (r.failures.length) section("Could not be read", r.failures);

  lines.push(`Full report: ${SITE_URL}/en/admin/growth`);
  return lines.join("\n");
}

export async function emailGrowthReport(report: GrowthReport): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY is not set");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: MAIL_FROM,
      to: SUPPORT_EMAIL,
      subject: `Weekly growth report, ${report.createdAt.slice(0, 10)}`,
      text: reportAsText(report),
    }),
  });
  if (!response.ok) {
    throw new Error(`Resend refused the report (HTTP ${response.status}): ${(await response.text()).slice(0, 300)}`);
  }
}
