import { sql, type SQL } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import { DEFAULT_LOCALE, SITE_LOCALES, absoluteUrl, isSiteLocale } from "@/lib/site-config";

/**
 * Which languages an article really exists in.
 *
 * Every dars and blog row has five content columns, but most rows only have the
 * English one filled. The other four locales then show the English text, and
 * each of those pages used to call itself the original (self-canonical, hreflang
 * for all five, all five in the sitemap). Google saw one English article at five
 * addresses and reported 64 pages as "Duplicate, Google chose different
 * canonical". Pages and the sitemap now both ask this file.
 */
export type SiteLocale = (typeof SITE_LOCALES)[number];

/** Which language to show when the reader's own is missing. */
const FALLBACK_ORDER: SiteLocale[] = ["en", "ur", "ar", "fr", "id"];

type LocalizedRow = object;

function column(row: LocalizedRow, field: "title" | "content", locale: SiteLocale): string {
  const key = `${field}${locale[0].toUpperCase()}${locale.slice(1)}`;
  const value = (row as Record<string, unknown>)[key];
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Locales with their own text. A column holding a copy of the English is not a
 * translation: an older generator wrote the same English into all five.
 */
export function contentLocales(row: LocalizedRow): SiteLocale[] {
  const english = column(row, "content", "en");
  return SITE_LOCALES.filter((locale) => {
    const text = column(row, "content", locale);
    return text !== "" && (locale === "en" || text !== english);
  });
}

/** The language actually shown to a reader who asked for `locale`. */
export function shownLocale(available: SiteLocale[], locale: string): SiteLocale {
  const own = available.find((l) => l === locale);
  return own ?? FALLBACK_ORDER.find((l) => available.includes(l)) ?? "en";
}

export function articleIn(row: LocalizedRow, locale: SiteLocale) {
  return {
    title: column(row, "title", locale) || column(row, "title", "en") || "Untitled",
    content: column(row, "content", locale),
    dir: locale === "ur" || locale === "ar" ? ("rtl" as const) : ("ltr" as const),
  };
}

/**
 * The one address an article is known by when it is read under `locale`: its own
 * page if it is written in that language, otherwise the page of the original.
 * Canonical, og:url and structured data must all give this same answer.
 */
export function articleUrl(available: SiteLocale[], locale: string, path: string): string {
  return absoluteUrl(shownLocale(available, locale), path);
}

/** "English" as a reader of `locale` would say it. */
export function languageName(language: SiteLocale, locale: string): string {
  return new Intl.DisplayNames([locale], { type: "language" }).of(language) ?? language;
}

/**
 * Canonical + hreflang for an article.
 *
 * A page showing its own language points at itself and at its real
 * translations. A page showing a fallback points at the original and claims no
 * translations.
 */
export function articleAlternates(available: SiteLocale[], locale: string, path: string) {
  if (!isSiteLocale(locale) || available.length === 0) return {};

  const canonical = articleUrl(available, locale, path);
  if (shownLocale(available, locale) !== locale) return { canonical };

  const languages: Record<string, string> = {};
  for (const l of available) languages[l] = absoluteUrl(l, path);
  languages["x-default"] = absoluteUrl(
    available.includes(DEFAULT_LOCALE) ? DEFAULT_LOCALE : shownLocale(available, "en"),
    path
  );
  return { canonical, languages };
}

/**
 * The same rule as contentLocales(), asked in SQL so the sitemap does not have
 * to download every article to know which languages it exists in.
 */
export function contentLocalesSql(columns: Record<SiteLocale, PgColumn>): SQL<SiteLocale[]> {
  const { en } = columns;
  const parts = SITE_LOCALES.map((l) =>
    l === "en"
      ? sql`case when btrim(coalesce(${en}, '')) <> '' then ${sql.raw("'en'")} end`
      : sql`case when btrim(coalesce(${columns[l]}, '')) <> '' and btrim(${columns[l]}) is distinct from btrim(${en}) then ${sql.raw(`'${l}'`)} end`
  );
  return sql<SiteLocale[]>`array_remove(array[${sql.join(parts, sql`, `)}]::text[], null)`;
}
