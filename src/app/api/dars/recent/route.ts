import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { dailyDars } from "@/lib/db/schema";
import { and, desc, notInArray } from "drizzle-orm";
import { publishedDars } from "@/lib/content/publication";
import { REPEATED_DARS } from "@/lib/content/repeated-dars";
import { openingText } from "@/lib/markdown";

function excerpt(content: string | null): string | null {
  return content ? openingText(content, 110) : null;
}

/**
 * GET /api/dars/recent
 * Returns 3 most recent published daily dars records.
 * No auth required.
 */
export async function GET() {
  try {
    const db = getDb();

    const rows = await db
      .select({
        id: dailyDars.id,
        slug: dailyDars.slug,
        titleEn: dailyDars.titleEn,
        titleUr: dailyDars.titleUr,
        titleAr: dailyDars.titleAr,
        titleFr: dailyDars.titleFr,
        titleId: dailyDars.titleId,
        contentEn: dailyDars.contentEn,
        contentUr: dailyDars.contentUr,
        category: dailyDars.category,
        publishedAt: dailyDars.publishedAt,
        createdAt: dailyDars.createdAt,
      })
      .from(dailyDars)
      .where(and(publishedDars(), notInArray(dailyDars.slug, REPEATED_DARS)))
      .orderBy(desc(dailyDars.createdAt))
      .limit(3);

    const darsItems = rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      titleEn: r.titleEn,
      titleUr: r.titleUr,
      titleAr: r.titleAr,
      titleFr: r.titleFr,
      titleId: r.titleId,
      excerptEn: excerpt(r.contentEn),
      excerptUr: excerpt(r.contentUr),
      category: r.category,
      publishedAt: r.publishedAt?.toISOString() ?? r.createdAt.toISOString(),
      createdAt: r.createdAt.toISOString(),
    }));

    return NextResponse.json({ dars: darsItems });
  } catch (err) {
    console.error("Dars recent fetch error:", err);
    return NextResponse.json({ dars: [] });
  }
}
