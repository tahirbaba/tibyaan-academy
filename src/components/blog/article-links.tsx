import { Link } from "@/i18n/navigation";
import type { ArticleLink } from "@/lib/content/articles";

/** Published articles worth reading next. Nothing at all when there are none. */
export function ArticleLinks({ title, articles }: { title: string; articles: ArticleLink[] }) {
  if (articles.length === 0) return null;
  return (
    <div className="mt-12">
      <h2 className="mb-4 font-display text-2xl font-semibold text-primary dark:text-foreground">{title}</h2>
      <ul className="space-y-3">
        {articles.map(({ slug, title }) => (
          <li key={slug}>
            <Link href={`/blog/${slug}`} className="font-medium text-primary underline underline-offset-4 dark:text-foreground">
              {title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
