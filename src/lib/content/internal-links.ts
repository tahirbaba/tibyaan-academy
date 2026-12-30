export const COURSE_PAGES = [
  { key: "nazra", path: "/en/courses/nazra-quran", label: "Nazra Quran course" },
  { key: "hifz", path: "/en/courses/hifz-quran", label: "Hifz Quran course" },
  { key: "arabic", path: "/en/courses/arabic-language", label: "Arabic Language course" },
  { key: "aalim", path: "/en/courses/aalim-course", label: "Aalim course" },
] as const;

/** Dars category → the course that category most naturally leads into. */
const CATEGORY_TO_COURSE: Record<string, (typeof COURSE_PAGES)[number]["key"]> = {
  quran: "nazra",
  dua: "nazra",
  hadith: "aalim",
  fiqh: "aalim",
  seerah: "aalim",
};

export function pickCourseLink(categoryOrTopic: string): (typeof COURSE_PAGES)[number] {
  const direct = CATEGORY_TO_COURSE[categoryOrTopic.toLowerCase()];
  if (direct) return COURSE_PAGES.find((c) => c.key === direct)!;

  const haystack = categoryOrTopic.toLowerCase();
  if (haystack.includes("hifz") || haystack.includes("memoris") || haystack.includes("memoriz")) {
    return COURSE_PAGES.find((c) => c.key === "hifz")!;
  }
  if (haystack.includes("arabic")) return COURSE_PAGES.find((c) => c.key === "arabic")!;
  if (haystack.includes("aalim") || haystack.includes("nizami") || haystack.includes("scholar")) {
    return COURSE_PAGES.find((c) => c.key === "aalim")!;
  }
  return COURSE_PAGES.find((c) => c.key === "nazra")!;
}

/**
 * Prompt fragment for the one link a lesson may contain.
 *
 * It used to demand a country page link as well, which is how sentences about
 * "online Quran classes in Germany" ended up inside hadith lessons. A lesson is
 * read everywhere; the country pages are linked from the footer of every page.
 * The call to action under the lesson is the page template's own.
 */
export function internalLinkInstructions(course: (typeof COURSE_PAGES)[number]): string {
  return `Internal linking rules, follow exactly:
- Exactly one link in the body, to ${course.path}, in a sentence where a reader who wants to study this subject further would use it (anchor text describing the ${course.label}).
- No other link.
- Do NOT add a closing call-to-action block; the page template renders its own.`;
}
