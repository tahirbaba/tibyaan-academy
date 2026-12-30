import { ContentReviewClient } from "./content-review-client";

export const metadata = {
  title: "Content Review",
  robots: { index: false, follow: false },
};

/** The approval emails link here with ?type=&slug=, to open that one item. */
export default async function ContentReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string | string[]; slug?: string | string[] }>;
}) {
  const { type, slug } = await searchParams;
  const isItem = (type === "dars" || type === "blog") && typeof slug === "string";
  return <ContentReviewClient open={isItem ? { type, slug } : null} />;
}
