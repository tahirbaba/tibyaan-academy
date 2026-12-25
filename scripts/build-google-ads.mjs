/**
 * Writes the Google Ads search campaigns as CSV files for Google Ads Editor.
 *
 *   node scripts/build-google-ads.mjs
 *
 * The words live here, once. The script refuses to write anything that breaks
 * Google's length limits or claims something the academy cannot prove, so an
 * advert is never rejected, or worse accepted, for a typo made in a spreadsheet.
 */
import { mkdirSync, writeFileSync } from "node:fs";

const SITE = "https://tibyaanacademy.com";
const OUT = new URL("../docs/growth/google-ads/", import.meta.url);

/** One campaign per country, so each has its own budget and can be stopped alone. */
const COUNTRIES = [
  { code: "uk", name: "United Kingdom", places: ["uk", "london", "birmingham"], budget: 10 },
  { code: "usa", name: "United States", places: ["usa", "new york", "texas"], budget: 10 },
  { code: "canada", name: "Canada", places: ["canada", "toronto"], budget: 10 },
  { code: "australia", name: "Australia", places: ["australia", "sydney", "melbourne"], budget: 10 },
  { code: "uae", name: "United Arab Emirates", places: ["uae", "dubai", "abu dhabi"], budget: 10 },
];

/** True for every course, and said on the landing page too. */
const SHARED_HEADLINES = [
  "Try 5 Days Free",
  "No Card for the Trial",
  "One Student, One Teacher",
  "Live Lessons on Zoom",
  "You Choose the Time",
  "Learn From Home",
  "Tibyaan Academy",
];

const GROUPS = [
  {
    name: "Quran classes for kids",
    course: "nazra",
    path: ["quran", "kids"],
    keywords: ["online quran classes for kids", "quran classes for kids", "quran teacher for kids", "online quran teacher for kids", "learn quran online for kids"],
    headlines: ["Online Quran Classes for Kids", "A Quran Teacher for Your Child", "Quran Reading With Tajweed", "Quran Lessons After School"],
    descriptions: [
      "Your child reads to a live teacher, one to one on Zoom. Try 5 days free, no card.",
      "You choose the days and time. From first letters to fluent reading, with Tajweed.",
      "Send the short form and we reply on WhatsApp within 24 hours to arrange the first lesson.",
      "Between lessons your child can practise with AI Ustaz. Nothing is charged automatically.",
    ],
  },
  {
    name: "Online Quran teacher",
    course: "nazra",
    path: ["quran", "teacher"],
    keywords: ["online quran classes", "online quran teacher", "online quran tutor", "learn quran online", "learn quran with tajweed online", "quran classes for adults"],
    placeKeywords: ["online quran classes", "quran teacher"],
    headlines: ["Online Quran Classes", "A Live Online Quran Teacher", "Learn Quran With Tajweed", "For Children and Adults"],
    descriptions: [
      "Learn to read the Quran one to one with a live teacher on Zoom. Try 5 days free, no card.",
      "Beginner or returning after years: start at your own level, at a time you choose.",
      "Send the short form and we reply on WhatsApp within 24 hours to arrange the first lesson.",
      "Between lessons you can practise with AI Ustaz. Nothing is charged automatically.",
    ],
  },
  {
    name: "Hifz",
    course: "hifz",
    path: ["hifz", "online"],
    keywords: ["online hifz classes", "hifz classes online", "online hifz program", "hifz teacher online", "memorize quran online", "memorise quran online"],
    headlines: ["Online Hifz Classes", "Memorise With a Live Teacher", "Sabaq, Sabqi and Manzil", "Hifz Alongside School"],
    descriptions: [
      "Hifz one to one with a live teacher, five days a week on Zoom. Try 5 days free, no card.",
      "New lesson, recent revision and old revision, heard and tracked by your own teacher.",
      "Send the short form and we reply on WhatsApp within 24 hours to arrange the first lesson.",
      "You choose the time, so Hifz fits around school or work. Nothing is charged automatically.",
    ],
  },
  {
    name: "Arabic",
    course: "arabic",
    path: ["arabic", "online"],
    keywords: ["online arabic classes for kids", "arabic teacher online", "learn quranic arabic online", "quranic arabic course", "online arabic tutor"],
    headlines: ["Online Arabic Lessons", "An Arabic Teacher on Zoom", "Learn to Read Arabic", "Arabic for Kids and Adults"],
    descriptions: [
      "Learn Arabic one to one with a live teacher on Zoom. Try 5 days free, no card.",
      "Reading, writing and speaking from the very first letters, at a time you choose.",
      "Send the short form and we reply on WhatsApp within 24 hours to arrange the first lesson.",
      "Between lessons you can practise with AI Ustaz. Nothing is charged automatically.",
    ],
  },
];

/** Searches by people who are not looking for a teacher. */
const NEGATIVES = [
  "jobs", "job", "salary", "vacancy", "vacancies", "hiring", "career", "become a quran teacher",
  "pdf", "mp3", "download", "apk", "app", "wallpaper", "ringtone", "lyrics",
  "translation", "recitation", "listen", "radio", "youtube", "surah yaseen", "surah rahman",
  "completely free", "free of cost", "free course", "worksheets", "printable", "ebay", "amazon",
  "duolingo", "rosetta stone", "degree", "university", "near me",
];

const LIMITS = { headline: 30, description: 90, path: 15 };
const UNPROVEN = /\d\s?\+|★|\bbest\b|\bno\.?\s?1\b|#1|guarante|certified|qualified|\bthousands\b|\bhundreds\b/i;

function check(ads) {
  const problems = [];
  const fits = (text, kind, where) => {
    if (text.length > LIMITS[kind]) problems.push(`${where}: "${text}" is ${text.length}, limit ${LIMITS[kind]}`);
    if (UNPROVEN.test(text)) problems.push(`${where}: "${text}" makes a claim we cannot prove`);
    if (/!|[A-Z]{5,}/.test(text)) problems.push(`${where}: "${text}" has "!" or shouting`);
  };
  for (const g of ads) {
    const headlines = [...g.headlines, ...SHARED_HEADLINES];
    if (headlines.length > 15 || g.descriptions.length > 4) problems.push(`${g.name}: too many texts`);
    if (new Set(headlines).size !== headlines.length) problems.push(`${g.name}: repeated headline`);
    headlines.forEach((h) => fits(h, "headline", g.name));
    g.descriptions.forEach((d) => fits(d, "description", g.name));
    g.path.forEach((p) => fits(p, "path", g.name));
    for (const k of g.keywords) {
      const blocked = NEGATIVES.find((n) => ` ${k} `.includes(` ${n} `));
      if (blocked) problems.push(`${g.name}: our own negative "${blocked}" would block "${k}"`);
    }
  }
  return problems;
}

const cell = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : String(v));

function toCsv(rows) {
  const columns = [...new Set(rows.flatMap(Object.keys))];
  return [columns, ...rows.map((r) => columns.map((c) => r[c] ?? ""))].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

function campaignRows(country) {
  const campaign = `${country.code}-search`;
  const rows = [
    {
      Campaign: campaign,
      "Campaign type": "Search",
      "Campaign status": "Paused",
      Budget: country.budget,
      "Bid strategy type": "Maximize clicks",
      Languages: "en",
      Location: country.name,
      "Final URL suffix": `utm_source=google&utm_medium=cpc&utm_campaign=${campaign}&utm_term={keyword}`,
    },
    ...NEGATIVES.map((n) => ({ Campaign: campaign, Keyword: n, "Criterion type": "Campaign negative phrase" })),
  ];
  for (const g of GROUPS) {
    const group = { Campaign: campaign, "Ad group": g.name };
    const url = `${SITE}/en/free-trial?course=${g.course}&country=${country.code}`;
    const placed = (g.placeKeywords ?? []).flatMap((k) => country.places.map((p) => `${k} ${p}`));
    rows.push({ ...group, "Ad group status": "Enabled" });
    for (const keyword of [...g.keywords, ...placed]) {
      for (const match of ["Exact", "Phrase"]) rows.push({ ...group, Keyword: keyword, "Criterion type": match });
    }
    rows.push({
      ...group,
      "Ad type": "Responsive search ad",
      "Final URL": url,
      ...Object.fromEntries([...g.headlines, ...SHARED_HEADLINES].map((h, i) => [`Headline ${i + 1}`, h])),
      ...Object.fromEntries(g.descriptions.map((d, i) => [`Description ${i + 1}`, d])),
      "Path 1": g.path[0],
      "Path 2": g.path[1],
    });
  }
  return rows;
}

const problems = check(GROUPS);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
mkdirSync(OUT, { recursive: true });
for (const country of COUNTRIES) {
  const rows = campaignRows(country);
  // The BOM makes Excel read the file as UTF-8.
  writeFileSync(new URL(`${country.code}.csv`, OUT), "\uFEFF" + toCsv(rows));
  const count = (f) => rows.filter(f).length;
  console.log(`${country.code}: ${count((r) => r["Ad type"])} adverts, ${count((r) => ["Exact", "Phrase"].includes(r["Criterion type"]))} keywords, ${NEGATIVES.length} negatives`);
}
