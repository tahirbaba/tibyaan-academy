import { NextRequest, NextResponse } from "next/server";
import { requireDbAdmin } from "@/lib/db-role";
import { getDb } from "@/lib/db";
import { reviews, users, courses } from "@/lib/db/schema";
import { eq, and, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireDbAdmin();
    if (!auth.ok) return auth.response;

    const db = getDb();
    const { searchParams } = new URL(request.url);
    const filter = searchParams.get("filter") || "pending";

    let condition;
    switch (filter) {
      case "approved":
        condition = and(eq(reviews.isApproved, true), eq(reviews.isFeatured, false));
        break;
      case "rejected":
        // aiModerated is set when an admin decides, so without it the review is
        // still waiting, not rejected.
        condition = and(eq(reviews.isApproved, false), eq(reviews.aiModerated, true));
        break;
      case "featured":
        condition = eq(reviews.isFeatured, true);
        break;
      case "pending":
      default:
        condition = and(eq(reviews.isApproved, false), eq(reviews.aiModerated, false));
        break;
    }

    const reviewList = await db
      .select({
        id: reviews.id,
        studentName: users.fullName,
        courseName: courses.nameEn,
        rating: reviews.rating,
        reviewText: reviews.reviewText,
        isApproved: reviews.isApproved,
        isFeatured: reviews.isFeatured,
        aiSpamScore: reviews.aiSpamScore,
        createdAt: reviews.createdAt,
      })
      .from(reviews)
      .leftJoin(users, eq(reviews.studentId, users.id))
      .leftJoin(courses, eq(reviews.courseId, courses.id))
      .where(condition)
      .orderBy(sql`${reviews.createdAt} DESC`)
      .limit(50);

    return NextResponse.json({ reviews: reviewList });
  } catch (error) {
    console.error("Admin reviews error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
