import type { SiteLocale } from "@/lib/content/languages";
import { contentToPlainText } from "@/lib/markdown";

/**
 * What a machine can check before a person spends time reading.
 *
 * It does not judge whether an article is good or its religious content right.
 * That stays with the reviewer, who approves every article.
 */
export interface WrittenArticle {
  title: string;
  metaDescription: string;
  content: string;
  keywords: string[];
  /** Every ayah, hadith or scholar the text leans on, for the reviewer. */
  citations: { reference: string; usedFor: string }[];
  /** For a reviewer who does not read French or Indonesian. */
  englishSummary: string;
}

const MIN_WORDS = 650;

/** Claims the academy has not proved. In an article they would be ours. */
const FORBIDDEN: [RegExp, string][] = [
  [/\b\d[\d,.]*\s?\+\s?(students|families|teachers|countries|classes|élèves|familles|siswa|keluarga)/i, "a number of students, families or classes"],
  [/\b[45](\.\d)?\s?(★|\/\s?5|stars?\b|étoiles?\b|bintang\b)/i, "a star rating"],
  [/\b(guarantee[ds]?|garanti(e|es|s)?|dijamin)\b/i, "a guarantee"],
  [/\b(number one|no\.?\s?1|#1)\b/i, 'a "number one" claim'],
];

/** Claims in this text that we could not back up. */
export function unprovenClaims(text: string): string[] {
  return FORBIDDEN.flatMap(([pattern, what]) => {
    const hit = text.match(pattern);
    return hit ? [`Remove ${what} ("${hit[0].trim()}"): the academy cannot prove it.`] : [];
  });
}

export function checkArticle(
  article: WrittenArticle,
  locale: SiteLocale,
  allowedLinks: string[],
  allowedPrices: number[]
): string[] {
  const problems: string[] = [];
  const { title, metaDescription, content } = article;
  const text = contentToPlainText(content);

  if (title.length < 15 || title.length > 75) {
    problems.push(`The title is ${title.length} characters; keep it between 15 and 75.`);
  }
  if (metaDescription.length < 70 || metaDescription.length > 170) {
    problems.push(`The meta description is ${metaDescription.length} characters; keep it between 70 and 170.`);
  }

  const words = text.split(/\s+/).length;
  if (words < MIN_WORDS) problems.push(`Only ${words} words; the reader needs at least ${MIN_WORDS}.`);

  if (/^#\s/m.test(content)) problems.push('Do not use "# " headings: the page shows the title itself.');
  if ((content.match(/^##\s/gm) ?? []).length < 3) problems.push('Use at least three "## " headings.');

  // Is it really in the language it claims? Count letters by script.
  const arabicScript = (text.match(/[\u0600-\u06FF\u0750-\u077F]/g) ?? []).length;
  const latin = (text.match(/[A-Za-zÀ-ÿ]/g) ?? []).length;
  const share = arabicScript / Math.max(1, arabicScript + latin);
  const wantsArabicScript = locale === "ur" || locale === "ar";
  if (wantsArabicScript ? share < 0.8 : share > 0.2) {
    problems.push(`The text is not written in the requested language (${locale}).`);
  }
  if (locale === "ur" && !/[ٹڈڑںےہگچپ]/.test(text)) problems.push("The text is Arabic, not Urdu.");

  for (const [, url] of content.matchAll(/\]\(\s*<?([^)>\s]+)/g)) {
    if (!allowedLinks.includes(url)) problems.push(`Remove the link to ${url}: it is not on the list of allowed links.`);
  }
  if (/<a\s/i.test(content)) problems.push("Write links in Markdown, not HTML.");

  problems.push(...unprovenClaims(`${title}\n${metaDescription}\n${text}`));
  for (const [, before, after] of text.matchAll(/(?:US)?\$\s?(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s?(?:US)?\$/g)) {
    const amount = Number(before ?? after);
    if (!allowedPrices.includes(amount)) problems.push(`$${amount} is not one of our prices. Use only the prices given, or none.`);
  }
  return [...new Set(problems)];
}
