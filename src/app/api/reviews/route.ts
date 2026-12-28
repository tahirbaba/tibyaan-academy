import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { and, eq } from "drizzle-orm";
import { createClient } from "@/lib/supabase/server";
import { getDb } from "@/lib/db";
import { enrollments, reviews } from "@/lib/db/schema";
import { REVIEWS_CACHE_TAG } from "@/lib/reviews";
import { UUID } from "@/lib/utils";

export const dynamic = "force-dynamic";

const MAX_LENGTH = 2000;

/** What the AI thinks of the text, as a hint for the admin. It decides nothing. */
async function spamScore(request: NextRequest, reviewText: string): Promise<string> {
  try {
    const res = await fetch(new URL("/api/admin/reviews/spam-check", request.url), {
      method: "POST",
      // That route wants a signed-in user. Without the cookie it answered 401
      // to every call and every review was scored 0.50.
      headers: { "Content-Type": "application/json", cookie: request.headers.get("cookie") ?? "" },
      body: JSON.stringify({ reviewText }),
    });
    const { spamScore } = await res.json();
    return spamScore || "0.50";
  } catch {
    return "0.50";
  }
}

/**
 * A student reviews a course they are enrolled in. It always waits for an
 * admin: nothing here can approve it. Writing again replaces the earlier review
 * and sends it back to the queue, so an approved text cannot be swapped.
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { courseId, rating, reviewText } = await request.json();
    const text = typeof reviewText === "string" ? reviewText.trim() : "";
    if (
      typeof courseId !== "string" || !UUID.test(courseId) ||
      !Number.isInteger(rating) || rating < 1 || rating > 5 ||
      text.length > MAX_LENGTH
    ) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const db = getDb();
    const [enrolled] = await db
      .select({ id: enrollments.id })
      .from(enrollments)
      .where(and(eq(enrollments.studentId, user.id), eq(enrollments.courseId, courseId)))
      .limit(1);
    if (!enrolled) {
      return NextResponse.json({ error: "Only students of this course can review it" }, { status: 403 });
    }

    const values = {
      rating,
      reviewText: text || null,
      isApproved: false,
      isFeatured: false,
      aiModerated: false,
      aiSpamScore: text ? await spamScore(request, text) : "0.00",
    };
    const updated = await db
      .update(reviews)
      .set(values)
      .where(and(eq(reviews.studentId, user.id), eq(reviews.courseId, courseId)))
      .returning({ id: reviews.id });
    if (updated.length === 0) {
      await db.insert(reviews).values({ ...values, studentId: user.id, courseId });
    } else {
      revalidateTag(REVIEWS_CACHE_TAG, { expire: 0 });
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Review submit error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
