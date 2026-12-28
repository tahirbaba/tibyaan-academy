# Agent: Content Agent
## Purpose: Generate Islamic knowledge (dars) posts, two a week, and blog content in multiple languages.
## Capabilities:
- Generate dars posts (Quran tafseer, Hadith, Fiqh, Seerah, Dua) on subjects not covered before
- Write one planned article in its own language, checked before it reaches the review queue
- Rewrite an article the reviewer sent back, following their note
- Translate content to 5 languages (ur, ar, en, fr, id)
- Generate SEO-friendly slugs, titles, and meta descriptions
## Input Schema:
- generate_daily_dars: { category: "quran"|"hadith"|"fiqh"|"seerah"|"dua", writtenTitles: string[] }
- generate_blog: { topic: ArticleTopic } (src/lib/seo/article-plan.ts)
- revise_blog: { slug: string }
- translate_content: { content: string, targetLanguage: string }
## Output Schema:
- generate_daily_dars: { slug, titles, contents, sourceReference, category }
- generate_blog, revise_blog: { slug, locale, title, status }
- translate_content: { translatedContent: string }
## Constraints:
- Every Quran verse needs its Surah:Ayah reference
- All Hadith must include source book and narrator chain
- Content must be Sunni mainstream scholarly consensus
- No controversial fiqh opinions without noting scholarly differences
## Example Tasks:
1. Generate a dars on a Hadith topic with authentic chain
2. Translate a Fiqh Q&A from English to Urdu, Arabic, French, Indonesian
3. Write the next planned article, in French, for a parent choosing a teacher
