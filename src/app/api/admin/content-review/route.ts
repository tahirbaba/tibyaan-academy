import { NextRequest, NextResponse } from "next/server";
import { sendFailureAlert } from "@/lib/alerts";
import { getDarsBySlug } from "@/lib/db/dars-queries";
import { and, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { blogPosts, dailyDars } from "@/lib/db/schema";
import { requireDbAdmin } from "@/lib/db-role";
import {
  articleIn,
  contentLocales,
  contentLocalesSql,
  shownLocale,
  type SiteLocale,
} from "@/lib/content/languages";
import { REVIEW_QUEUE_STATUSES } from "@/lib/content/publication";
import { shareTextFor } from "@/lib/growth/agent";
import { announcePages } from "@/lib/seo/indexnow";
import { absoluteUrl } from "@/lib/site-config";
import { renderPostContent } from "@/lib/markdown";
import { generateAndStorePoster, type PosterResult } from "@/lib/og/store-poster";

type PostType = "dars" | "blog";

const darsLocales = contentLocalesSql({
  ur: dailyDars.contentUr, ar: dailyDars.contentAr, en: dailyDars.contentEn,
  fr: dailyDars.contentFr, id: dailyDars.contentId,
});
const blogLocales = contentLocalesSql({
  ur: blogPosts.contentUr, ar: blogPosts.contentAr, en: blogPosts.contentEn,
  fr: blogPosts.contentFr, id: blogPosts.contentId,
});

/** Admin check against the role in the users table, not user_metadata. */
async function requireAdmin() {
  const auth = await requireDbAdmin();
  if (!auth.ok) return { error: auth.response };
  return { user: auth.user };
}

/** GET — the pending queue, newest first, plus a count for the badge. */
export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const db = getDb();
  const url = new URL(request.url);
  const slug = url.searchParams.get("slug");
  const type = url.searchParams.get("type") as PostType | null;

  // Single item — the full record, for the review detail view.
  if (slug && type) {
    const rows =
      type === "dars"
        // Not a bare select(): that asks for every column in the schema, so a
        // column the migrations have not created yet breaks the whole review
        // queue and nothing can be approved. See lib/db/dars-queries.ts.
        ? [await getDarsBySlug(slug, "admin content review")].filter(Boolean)
        : await db.select().from(blogPosts).where(eq(blogPosts.slug, slug)).limit(1);

    if (!rows[0]) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const item = rows[0];
    const locales = contentLocales(item);
    return NextResponse.json({
      type,
      item,
      // Rendered server-side with the same pipeline the public page uses, so the
      // reviewer sees exactly what will go live. Every language is included:
      // approving publishes all of them, not only the English.
      versions: (locales.length ? locales : [shownLocale(locales, "en")]).map((locale) => {
        const { title, content, dir } = articleIn(item, locale);
        return { locale, title, dir, html: renderPostContent(content) };
      }),
    });
  }

  const [darsRows, blogRows] = await Promise.all([
    db
      .select({
        slug: dailyDars.slug,
        titleUr: dailyDars.titleUr, titleAr: dailyDars.titleAr, titleEn: dailyDars.titleEn,
        titleFr: dailyDars.titleFr, titleId: dailyDars.titleId,
        locales: darsLocales,
        category: dailyDars.category,
        status: dailyDars.status,
        sourceReference: dailyDars.sourceReference,
        reviewNote: dailyDars.reviewNote,
        createdAt: dailyDars.createdAt,
      })
      .from(dailyDars)
      .where(inArray(dailyDars.status, REVIEW_QUEUE_STATUSES))
      .orderBy(desc(dailyDars.createdAt)),
    db
      .select({
        slug: blogPosts.slug,
        titleUr: blogPosts.titleUr, titleAr: blogPosts.titleAr, titleEn: blogPosts.titleEn,
        titleFr: blogPosts.titleFr, titleId: blogPosts.titleId,
        locales: blogLocales,
        status: blogPosts.status,
        reviewNote: blogPosts.reviewNote,
        createdAt: blogPosts.createdAt,
      })
      .from(blogPosts)
      .where(inArray(blogPosts.status, REVIEW_QUEUE_STATUSES))
      .orderBy(desc(blogPosts.createdAt)),
  ]);

  const listed = <R extends { locales: SiteLocale[] }>({ locales, ...row }: R) => {
    const locale = shownLocale(locales, "en");
    return { ...row, locales, title: articleIn(row, locale).title };
  };
  const items = [
    ...darsRows.map((r) => ({ ...listed(r), type: "dars" as const })),
    ...blogRows.map((r) => ({ ...listed(r), type: "blog" as const, category: null, sourceReference: null })),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  return NextResponse.json({ count: items.length, items });
}

/** POST — approve / reject / request revision. */
export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const body = (await request.json()) as {
    type?: PostType;
    slug?: string;
    action?: "approve" | "reject" | "request_revision";
    note?: string;
  };

  const { type, slug, action, note } = body;
  if (!type || !slug || !action) {
    return NextResponse.json({ error: "type, slug and action are required" }, { status: 400 });
  }
  if ((action === "reject" || action === "request_revision") && !note?.trim()) {
    return NextResponse.json(
      { error: action === "reject" ? "A rejection reason is required" : "A revision note is required" },
      { status: 400 }
    );
  }

  const now = new Date();
  const patch =
    action === "approve"
      ? {
          status: "published" as const,
          isPublished: true,
          publishedAt: now,
          reviewNote: null,
          reviewedBy: auth.user!.id,
          reviewedAt: now,
        }
      : {
          status: (action === "reject" ? "rejected" : "needs_revision") as
            | "rejected"
            | "needs_revision",
          isPublished: false,
          publishedAt: null,
          reviewNote: note!.trim(),
          reviewedBy: auth.user!.id,
          reviewedAt: now,
        };

  const db = getDb();
  const updated =
    type === "dars"
      ? await db
          .update(dailyDars)
          .set(patch)
          .where(and(eq(dailyDars.slug, slug), inArray(dailyDars.status, REVIEW_QUEUE_STATUSES)))
          .returning({
            slug: dailyDars.slug, status: dailyDars.status, locales: darsLocales,
            titleUr: dailyDars.titleUr, titleAr: dailyDars.titleAr, titleEn: dailyDars.titleEn,
            titleFr: dailyDars.titleFr, titleId: dailyDars.titleId,
          })
      : await db
          .update(blogPosts)
          .set(patch)
          .where(and(eq(blogPosts.slug, slug), inArray(blogPosts.status, REVIEW_QUEUE_STATUSES)))
          .returning({
            slug: blogPosts.slug, status: blogPosts.status, locales: blogLocales,
            titleUr: blogPosts.titleUr, titleAr: blogPosts.titleAr, titleEn: blogPosts.titleEn,
            titleFr: blogPosts.titleFr, titleId: blogPosts.titleId,
          });

  if (!updated[0]) {
    return NextResponse.json(
      { error: "Item not found, or it is no longer awaiting review" },
      { status: 404 }
    );
  }

  // The poster is made once, here, rather than on every page view and every
  // time a social crawler calls. Only on approval of a dars, and only after
  // the approval itself has committed.
  let poster: PosterResult | null = null;
  if (type === "dars" && action === "approve") {
    poster = await generateAndStorePoster(slug);

    // Loud, not only visible. The client shows the warning on the queue, but a
    // reviewer who navigates away would miss it — so a failed poster also
    // emails, the same way a failed cron does. This is the failure that
    // published the first dars in four months with no stored image and told
    // no one, because the warning was dropped client-side.
    if (!poster.ok) {
      await sendFailureAlert({
        source: "content-review:poster",
        summary: `Dars "${slug}" published, but its poster failed to generate`,
        error: new Error(poster.reason),
        context: {
          slug,
          consequence: "The page falls back to rendering the poster on demand; nothing is stored.",
        },
      });
    }
  }

  // Tell the search engines that listen. Only the languages that really exist.
  const { locales, status } = updated[0];
  const announced =
    action === "approve"
      ? await announcePages(locales.map((l) => absoluteUrl(l, `/${type}/${slug}`)))
      : null;
  if (announced?.status === "failed") {
    await sendFailureAlert({
      source: "content-review:indexnow",
      summary: `"${slug}" is published, but Bing could not be told about it`,
      error: new Error(announced.reason),
      context: { consequence: "Search engines will still find it through the sitemap, only later." },
    });
  }

  let share: { text: string; url: string } | undefined;
  if (action === "approve") {
    const locale = shownLocale(locales, "en");
    share = {
      text: (await shareTextFor(slug)) ?? articleIn(updated[0], locale).title,
      url: absoluteUrl(locale, `/${type}/${slug}`),
    };
  }

  // Reported, never silent: a failed poster leaves the dars published with no
  // stored image, which the page handles by falling back to the on-demand
  // route — but the admin is told it happened rather than left to find out.
  const warnings = [
    poster && !poster.ok ? `the poster could not be generated: ${poster.reason}` : null,
    announced?.status === "failed" ? `Bing could not be told: ${announced.reason}` : null,
  ].filter(Boolean);
  return NextResponse.json({
    success: true,
    slug,
    status,
    ...(share ? { share } : {}),
    ...(poster ? { poster } : {}),
    ...(warnings.length ? { warning: `Published, but ${warnings.join("; and ")}` } : {}),
  });
}
