import { getTranslations } from "next-intl/server";
import { Star } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { CourseKey } from "@/lib/pricing";
import { approvedReviews, type PublicReview } from "@/lib/reviews";

export async function ReviewCards({ reviews }: { reviews: PublicReview[] }) {
  const t = await getTranslations("reviewsSection");
  return (
    <ul className="flex flex-wrap justify-center gap-6">
      {reviews.map((r) => (
        <li
          key={r.id}
          className={`flex w-full flex-col rounded-xl border bg-card p-6 md:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] ${r.isFeatured ? "ring-2 ring-primary/20" : ""}`}
        >
          <div className="flex gap-0.5" role="img" aria-label={`${r.rating}/5`}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                aria-hidden
                className={`h-4 w-4 ${star <= r.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
              />
            ))}
          </div>
          {r.text && (
            <p dir="auto" className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
              &ldquo;{r.text}&rdquo;
            </p>
          )}
          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-foreground">{r.name ?? t("student")}</span>
            <span className="text-xs text-muted-foreground">{t("verifiedStudent")}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * Up to three approved reviews, or nothing at all while there are none.
 * On a course page, only reviews of that course.
 */
export async function ApprovedReviews({ course }: { course?: CourseKey }) {
  const [reviews, t] = await Promise.all([approvedReviews(course), getTranslations("reviewsSection")]);
  if (reviews.length === 0) return null;

  return (
    <section className="bg-background px-4 py-16">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center text-2xl font-bold text-primary md:text-3xl">{t("fromStudents")}</h2>
        <p className="mx-auto mb-8 mt-3 max-w-2xl text-center text-sm text-muted-foreground">{t("howWeCollect")}</p>
        <ReviewCards reviews={reviews.slice(0, 3)} />
        <p className="mt-8 text-center">
          <Link href="/reviews" className="font-medium text-primary underline">
            {t("seeAll")}
          </Link>
        </p>
      </div>
    </section>
  );
}
