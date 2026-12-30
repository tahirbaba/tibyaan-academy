/**
 * Lessons that repeat one we already had: lesson → the one Google should show.
 *
 * Until December 2026 the writer was not told what had been written before, so
 * the same question was answered up to four times. Google shows one page per
 * site for a question, and four of ours were splitting that chance.
 *
 * Nothing is deleted. A repeated lesson still opens at its own address; it
 * names the kept lesson as its canonical and leaves the lists, the feed and the
 * sitemap. To bring one back, remove its line. A kept lesson must exist in
 * every language its repeats do.
 */
const REPEATS_OF: Record<string, string[]> = {
  // Wiping over socks
  "2026-04-27-wiping-over-socks-wudu-conditions-2025": [
    "2026-05-02-wiping-over-socks-wudu-2024",
    "2026-05-07-wiping-over-socks-wudu-ruling-2024",
  ],
  // Entering the masjid: the short dua in five languages, and the English guide
  "2026-04-29-dua-entering-masjid-2024": ["2026-05-09-dua-entering-mosque-2024"],
  "2026-10-01-dua-entering-masjid-muslim-guide-uae": ["2026-10-11-dua-entering-mosque-masjid-daily-sunnah"],
  // "Seeking knowledge is an obligation"
  "2026-09-28-hadith-seeking-knowledge-obligatory-muslim": [
    "2026-10-08-hadith-seeking-knowledge-obligation-muslim",
    "2026-10-13-hadith-knowledge-seeking-obligatory-quran-unterricht-deutschland",
    "2026-10-18-hadith-seeking-knowledge-obligation-muslim-canada",
  ],
  // Forgiveness at the conquest of Makkah
  "2026-09-30-prophet-muhammad-forgiveness-conquest-makkah-lesson": [
    "2026-10-10-prophet-muhammad-forgiveness-conquest-makkah-lesson",
    "2026-10-15-prophet-muhammad-forgiveness-makkah-conquest-lesson",
  ],
  // Surah Al-Asr
  "2026-10-02-surah-al-asr-tafseer-time-management-islam": [
    "2026-10-07-surah-al-asr-tafseer-time-management-muslims-uk",
    "2026-10-17-surah-al-asr-tafseer-time-management-success",
  ],
  // Taif
  "2026-10-05-prophet-muhammad-mercy-to-enemies-taif-incident": [
    "2026-10-20-prophet-muhammad-kindness-to-enemies-lesson-indonesian-muslims",
  ],
  // Praying with shoes on
  "2026-10-09-can-you-pray-with-shoes-on-islamic-ruling": [
    "2026-10-14-can-i-pray-with-shoes-on-fiqh-qa",
    "2026-10-19-can-you-pray-with-shoes-on-fiqh-ruling",
  ],
};

const KEPT = new Map(
  Object.entries(REPEATS_OF).flatMap(([kept, repeats]) => repeats.map((slug) => [slug, kept] as const))
);

/** For a query that asks for only a few lessons. */
export const REPEATED_DARS = [...KEPT.keys()];

/** The lesson this one repeats, if it repeats one. */
export const keptLessonFor = (slug: string): string | undefined => KEPT.get(slug);

/**
 * Leaves out repeats whose kept lesson is in the same list. If the kept one has
 * been unpublished, its repeats come back instead of the subject disappearing.
 */
export function withoutRepeats<T extends { slug: string }>(lessons: T[]): T[] {
  const present = new Set(lessons.map((l) => l.slug));
  return lessons.filter((l) => {
    const kept = KEPT.get(l.slug);
    return !kept || !present.has(kept);
  });
}
