import { cache } from "react";
import { eq, gte } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { cohorts, darsCircles } from "@/lib/db/schema";
import { approvedReviews } from "@/lib/reviews";

/**
 * Pages whose whole content is a list that can be empty.
 *
 * While the list is empty the page stays open for visitors but is kept out of
 * Google and the sitemap: "No reviews yet" is not a page anybody searches for,
 * and in five languages it is five near-empty pages against the whole site.
 * It comes back by itself when there is something on it.
 */
const HAS_CONTENT = {
  "/reviews": async () => (await approvedReviews()).length > 0,
  "/group-classes": async () =>
    (await getDb().select({ id: cohorts.id }).from(cohorts).where(eq(cohorts.isPublished, true)).limit(1)).length > 0,
  "/dars-circles": async () =>
    (await getDb().select({ id: darsCircles.id }).from(darsCircles).where(gte(darsCircles.scheduledAt, new Date())).limit(1))
      .length > 0,
};

export type ListPage = keyof typeof HAS_CONTENT;
export const LIST_PAGES = Object.keys(HAS_CONTENT) as ListPage[];

export const hasContent = cache((page: ListPage): Promise<boolean> => HAS_CONTENT[page]());

/** Spread into a page's metadata. */
export async function robotsForList(page: ListPage) {
  return (await hasContent(page)) ? {} : { robots: { index: false, follow: true } };
}
