import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Circle, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { requireDbAdmin } from "@/lib/db-role";
import { cn } from "@/lib/utils";
import { agentStatus } from "@/lib/growth/agent";
import { articlePlanProgress } from "@/lib/seo/article-queue";
import { googleStatus } from "@/lib/seo/google-auth";
import type { SearchRow } from "@/lib/seo/search-console";
import { latestGrowthReport, type GrowthReport, type Tally } from "@/lib/seo/weekly-report";
import { SITE_URL } from "@/lib/site-config";
import { ClaudePanel } from "./claude-panel";

/**
 * The weekly growth report, and what is still not connected.
 *
 * Nothing here is caught: if the report cannot be read the page errors, because
 * a page of zeros would be believed.
 */
export default async function GrowthPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ google?: string }>;
}) {
  const [{ locale }, { google: signIn }] = await Promise.all([params, searchParams]);
  const admin = await requireDbAdmin();
  if (!admin.ok) redirect(`/${locale}`);

  const [t, report, plan, claude, google] = await Promise.all([
    getTranslations("admin"),
    latestGrowthReport(),
    articlePlanProgress(),
    agentStatus(),
    googleStatus(),
  ]);

  return (
    <div dir="ltr" className="max-w-5xl mx-auto space-y-6">
      <header className="flex items-center gap-3">
        <TrendingUp className="w-6 h-6 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t("sidebarGrowth")}</h1>
          <p className="text-sm text-muted-foreground">
            {report
              ? `Report of ${report.createdAt.slice(0, 10)}. A new one is made every Friday.`
              : "The first report is made on Friday at 04:00 UTC and emailed to the academy."}
          </p>
        </div>
      </header>

      <Connections google={google} />

      <Panel title="Google: what people search and where visitors come from">
        <GoogleAccess {...google} signIn={signIn} />
      </Panel>

      <Panel title="Claude on a schedule">
        <ClaudePanel {...claude} />
      </Panel>

      <Panel title="Articles">
        <p className="text-sm text-foreground">
          {plan.written} of {plan.planned} planned articles written.{" "}
          {plan.next ? (
            <>
              Next: <bdi className="font-medium">{plan.next.keyword}</bdi> ({plan.next.locale.toUpperCase()})
            </>
          ) : (
            "Every topic for this time of year has been written. New ones are needed."
          )}
        </p>
        <Link
          href="/admin/content-review"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          Read and approve waiting articles
          <ArrowRight className="w-4 h-4" />
        </Link>
      </Panel>

      {report && <Report report={report} />}
    </div>
  );
}

type GoogleState = Awaited<ReturnType<typeof googleStatus>>;

/** What to say when Google has sent the admin back here. */
const SIGN_IN_FAILED: Record<string, string> = {
  cancelled: "Nothing was changed: Google was not given permission.",
  expired: "The sign-in took too long or was started elsewhere. Press the button again.",
  failed: "The access could not be saved. Press the button again; the academy has been emailed about it.",
};

function GoogleAccess({ canSignIn, search, visits, problems, signIn }: GoogleState & { signIn?: string }) {
  const complete = search && visits;
  const notices = [...(signIn && SIGN_IN_FAILED[signIn] ? [SIGN_IN_FAILED[signIn]] : []), ...problems];
  return (
    <div className="space-y-4 text-sm">
      <p className="text-foreground">
        Search Console: <bdi className="font-medium">{search ?? "not connected"}</bdi>. Analytics:{" "}
        <bdi className="font-medium">{visits ?? "not connected"}</bdi>.
      </p>
      <p className="text-muted-foreground">
        Sign in with the Google account that opens them. This site can then read their numbers for the weekly report, and
        change nothing. If they belong to two accounts, connect twice.
      </p>
      {notices.length > 0 && (
        <ul role="alert" className="space-y-1 break-words text-red-700 dark:text-red-400">
          {notices.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}
      {canSignIn ? (
        // A plain link: it leaves the site, and must not be opened ahead of the click.
        <Button
          variant={complete ? "outline" : "default"}
          nativeButton={false}
          render={<a href={`${SITE_URL}/api/admin/growth/google`} />}
        >
          {complete ? "Connect again" : "Connect Google"}
        </Button>
      ) : (
        <p className="text-foreground">
          First save GOOGLE_OAUTH_CLIENT_ID and GOOGLE_OAUTH_CLIENT_SECRET in Vercel and deploy. The steps are in
          docs/growth/access-guide.md.
        </p>
      )}
    </div>
  );
}

function Connections({ google }: { google: GoogleState }) {
  const has = (name: string) => Boolean(process.env[name]?.trim());
  const items = [
    { name: "AI (Claude)", on: has("ANTHROPIC_API_KEY"), use: "writes and checks articles" },
    { name: "Email (Resend)", on: has("RESEND_API_KEY"), use: "sends enquiries and this report" },
    { name: "Google Analytics", on: has("NEXT_PUBLIC_GA_ID"), use: "counts visits and enquiries for Google Ads" },
    { name: "Search Console", on: google.search !== null, use: "shows what people search" },
    { name: "Analytics in this report", on: google.visits !== null, use: "shows which sources bring enquiries" },
    { name: "Meta Pixel", on: has("NEXT_PUBLIC_META_PIXEL_ID"), use: "counts enquiries from Facebook and Instagram ads" },
    { name: "TikTok Pixel", on: has("NEXT_PUBLIC_TIKTOK_PIXEL_ID"), use: "counts enquiries from TikTok ads" },
  ];
  return (
    <Panel title="Connections">
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map(({ name, on, use }) => (
          <li key={name} className="flex items-start gap-2.5 text-sm">
            {on ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <Circle className="w-5 h-5 text-muted-foreground shrink-0" />
            )}
            <span>
              <span className="font-medium text-foreground">{name}</span>{" "}
              <span className="text-muted-foreground">
                {on ? "set up" : "not set up"}, {use}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-muted-foreground">
        &ldquo;Set up&rdquo; means the key is saved, not that it works. The weekly report says when one does not.
      </p>
    </Panel>
  );
}

function Report({ report }: { report: GrowthReport }) {
  const { search, visits, enquiries, signups, site, advice } = report;
  return (
    <>
      {report.failures.length > 0 && (
        <div role="alert" className="flex gap-3 rounded-xl border border-red-300 bg-red-50 dark:bg-red-950/30 dark:border-red-900 p-4">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <div className="min-w-0 text-sm text-red-800 dark:text-red-300">
            <p className="font-semibold">Parts of this report could not be read</p>
            <ul className="mt-1 space-y-1 break-words">
              {report.failures.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {advice && (
        <Panel title="This week">
          <p className="text-foreground whitespace-pre-line">{advice.summary}</p>
          {advice.actions.length > 0 && (
            <ol className="mt-4 space-y-2 list-decimal ps-5 text-foreground">
              {advice.actions.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ol>
          )}
        </Panel>
      )}

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {search && search !== "not_connected" && (
          <>
            <Stat label="Clicks from Google" note="28 days" now={search.now.clicks} before={search.before.clicks} />
            <Stat label="Times shown in Google" note="28 days" now={search.now.impressions} before={search.before.impressions} />
          </>
        )}
        {enquiries && <Stat label="Enquiries" note="7 days" now={enquiries.thisWeek} before={enquiries.weekBefore} />}
        {signups && <Stat label="New student accounts" note="7 days" now={signups.thisWeek} before={signups.weekBefore} />}
      </div>

      {enquiries && enquiries.thisWeek > 0 && (
        <div className="grid gap-6 md:grid-cols-2">
          <Panel title="Where enquiries came from">
            <Counts rows={enquiries.bySource} />
          </Panel>
          <Panel title="Enquiries by country">
            <Counts rows={enquiries.byCountry} />
          </Panel>
        </div>
      )}

      {visits && visits !== "not_connected" && (
        <div className="grid gap-6 md:grid-cols-2">
          <Panel title="Where visitors came from" hint={`${visits.now.visits.toLocaleString("en")} visits in 28 days, ${visits.before.visits.toLocaleString("en")} before.`}>
            <Numbers
              columns={["Source", "Visits", "Enquiries"]}
              rows={visits.channels.map((c) => [c.label, c.visits, c.enquiries])}
            />
          </Panel>
          <Panel title="Where people from Google arrive" hint="Stayed means they did not leave at once.">
            <Numbers
              columns={["Page", "Visits", "Stayed"]}
              rows={visits.searchPages.map((p) => [p.page, p.visits, p.stayed])}
            />
          </Panel>
          {visits.topPages && (
            <Panel title="Pages most people opened" hint="In 28 days, wherever they came from. Admin, teacher and student pages are not counted.">
              <Numbers
                columns={["Page", "People", "Views"]}
                rows={visits.topPages.map((p) => [p.page, p.people, p.views])}
              />
            </Panel>
          )}
        </div>
      )}

      {search && search !== "not_connected" && (
        <>
          <Panel title="Almost on the first page" hint="Improve the page that already ranks for these. It is the quickest gain.">
            <Queries rows={search.opportunities.almostThere} />
          </Panel>
          <Panel title="Seen but not clicked" hint="A better title or description would help.">
            <Queries rows={search.opportunities.seenNotClicked} />
          </Panel>
          <Panel title="What people searched" hint="The searches that brought the most clicks.">
            <Queries rows={search.topQueries} />
          </Panel>
        </>
      )}

      {advice && advice.pageFixes.length > 0 && (
        <Panel title="Suggested titles" hint="Written by AI and not applied. Someone has to change these in the site.">
          <ul className="space-y-4">
            {advice.pageFixes.map((f) => (
              <li key={f.page} className="text-sm">
                <p className="text-muted-foreground break-all">{f.page}</p>
                <p dir="auto" className="font-medium text-foreground">{f.newTitle}</p>
                <p dir="auto" className="text-foreground">{f.newDescription}</p>
                <p className="text-muted-foreground">{f.why}</p>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {site && (
        <Panel title="Site check" hint={`${site.checked} of ${site.inSitemap} pages opened. Different ones each week.`}>
          {site.problems.length === 0 ? (
            <p className="text-sm text-foreground">No problems found on these pages.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {site.problems.map((p) => (
                <li key={p.url + p.problem} className="break-all text-foreground">
                  {p.url} <span className="text-red-700 dark:text-red-400">{p.problem}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      )}
    </>
  );
}

function Panel({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border bg-card p-5">
      <h2 className="font-semibold text-foreground">{title}</h2>
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Stat({ label, note, now, before }: { label: string; note: string; now: number; before: number }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold text-foreground">{now.toLocaleString("en")}</p>
      <p className="text-xs text-muted-foreground">
        {note}, {before.toLocaleString("en")} before
      </p>
    </div>
  );
}

function Counts({ rows }: { rows: Tally[] }) {
  return (
    <ul className="space-y-2 text-sm">
      {rows.map((r) => (
        <li key={r.label} className="flex justify-between gap-4">
          <span className="min-w-0 break-words text-foreground">{r.label}</span>
          <span className="font-medium tabular-nums text-foreground">{r.count}</span>
        </li>
      ))}
    </ul>
  );
}

function Queries({ rows }: { rows: SearchRow[] }) {
  return (
    <Numbers
      columns={["Search", "Shown", "Clicks", "Position"]}
      rows={rows.map((r) => [r.key, r.impressions, r.clicks, Math.round(r.position)])}
    />
  );
}

function Numbers({ columns, rows }: { columns: string[]; rows: [string, ...number[]][] }) {
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">None this time.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-muted-foreground border-b">
            {columns.map((name, i) => (
              <th key={name} className={cn("py-2 px-2 font-medium first:ps-0 last:pe-0", i === 0 ? "text-start" : "text-end")}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, ...numbers]) => (
            <tr key={label} className="border-b last:border-0">
              <td className="py-2 pe-2 break-words text-foreground"><bdi>{label}</bdi></td>
              {numbers.map((n, i) => (
                <td key={i} className="py-2 px-2 text-end tabular-nums last:pe-0">{n.toLocaleString("en")}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
