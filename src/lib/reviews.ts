import { unstable_cache } from "next/cache";
import { desc, eq } from "drizzle-orm";
import { sendFailureAlert } from "@/lib/alerts";
import { getDb } from "@/lib/db";
import { courses, reviews, users } from "@/lib/db/schema";
import type { CourseKey } from "@/lib/pricing";

export const REVIEWS_CACHE_TAG = "approved-reviews";

export interface PublicReview {
  id: string;
  /** Null when the account has no name. */
  name: string | null;
  course: string;
  rating: number;
  text: string | null;
  isFeatured: boolean;
}

/** "Ayesha Khan" is shown as "Ayesha K.": many of our students are children. */
function publicName(fullName: string | null): string | null {
  const [first, ...rest] = (fullName ?? "").trim().split(/\s+/);
  if (!first) return null;
  const last = rest.at(-1);
  return last ? `${first} ${[...last][0]}.` : first;
}

const readApproved = unstable_cache(
  async (): Promise<PublicReview[]> => {
    const rows = await getDb()
      .select({
        id: reviews.id,
        fullName: users.fullName,
        course: courses.courseType,
        rating: reviews.rating,
        text: reviews.reviewText,
        isFeatured: reviews.isFeatured,
      })
      .from(reviews)
      .innerJoin(users, eq(reviews.studentId, users.id))
      .innerJoin(courses, eq(reviews.courseId, courses.id))
      .where(eq(reviews.isApproved, true))
      .orderBy(desc(reviews.isFeatured), desc(reviews.createdAt));
    return rows.map(({ fullName, ...r }) => ({ ...r, name: publicName(fullName) }));
  },
  [REVIEWS_CACHE_TAG],
  // Only an admin's decision or a rewritten review changes this list, and both
  // clear the tag. The hour is a safety net.
  { tags: [REVIEWS_CACHE_TAG], revalidate: 3600 }
);

/**
 * Reviews written by enrolled students in their own account and approved by an
 * admin, featured ones first. Everything that says "reviews from our students"
 * must come from here, because these are the ones we can prove.
 */
export async function approvedReviews(course?: CourseKey): Promise<PublicReview[]> {
  try {
    const all = await readApproved();
    return course ? all.filter((r) => r.course === course) : all;
  } catch (error) {
    // Alert and rethrow: "no reviews" and "could not read them" are different.
    await sendFailureAlert({
      source: "reviews:approvedReviews",
      summary: "The approved reviews could not be read — pages that show them are failing.",
      error,
    });
    throw error;
  }
}
