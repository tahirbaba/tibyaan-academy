/**
 * Where an enquiry came from: which ad, which campaign, which site.
 *
 * Without this every enquiry looks the same, and there is no way to tell an ad
 * that brings families from one that only spends money.
 *
 * Only the KIND of ad click is kept ("google"), never the click id itself: an
 * id would link a named person to an ad account, and Google does not allow
 * conversion uploads for religious audiences anyway.
 */
export interface Attribution {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  /** The ad network whose click parameter was on the link. */
  ad_click?: "google" | "meta" | "tiktok" | "microsoft";
  /** Host only, never the full address of the page they came from. */
  referrer?: string;
  /** First page they saw. */
  landing?: string;
}

const TEXT_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "referrer",
  "landing",
] as const;

const CLICK_PARAMS = {
  gclid: "google",
  gbraid: "google",
  wbraid: "google",
  fbclid: "meta",
  ttclid: "tiktok",
  msclkid: "microsoft",
} as const;

const MAX_LENGTH = 150;

export function readAttribution(
  url: URL,
  referrer: string,
  ownHost: string
): Attribution {
  const found: Attribution = { landing: url.pathname.slice(0, MAX_LENGTH) };

  for (const key of TEXT_KEYS) {
    const value = key.startsWith("utm_") ? url.searchParams.get(key)?.trim() : null;
    if (value) found[key] = value.slice(0, MAX_LENGTH);
  }
  for (const [param, network] of Object.entries(CLICK_PARAMS)) {
    if (url.searchParams.has(param)) found.ad_click = network;
  }
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    if (host !== ownHost.replace(/^www\./, "")) found.referrer = host;
  } catch {
    // No referrer, or not a URL: they typed the address or came from an app.
  }
  return found;
}

/** Did this visit arrive through a tagged link or an ad? */
export function isCampaignVisit(a: Attribution): boolean {
  return Boolean(a.utm_source || a.utm_campaign || a.ad_click);
}

/** Keep only the known fields of whatever a browser sent. */
export function cleanAttribution(input: unknown): Attribution | null {
  if (typeof input !== "object" || input === null) return null;
  const raw = input as Record<string, unknown>;
  const clean: Attribution = {};
  for (const key of TEXT_KEYS) {
    const value = raw[key];
    if (typeof value === "string" && value.trim()) {
      clean[key] = value.trim().slice(0, MAX_LENGTH);
    }
  }
  const network = Object.values(CLICK_PARAMS).find((n) => n === raw.ad_click);
  if (network) clean.ad_click = network;
  return clean;
}

const AD_NAMES = {
  google: "Google Ads",
  meta: "Facebook / Instagram",
  tiktok: "TikTok",
  microsoft: "Microsoft Ads",
} as const;

const PAID_MEDIUMS = /^(cpc|ppc|paid|paid[_-]?social|ads?)$/i;

/** One readable label, e.g. "Google Ads — uk-nazra" or "Google search". */
export function sourceLabel(a: Attribution | null | undefined): string {
  if (!a) return "Not recorded";
  const campaign = a.utm_campaign ? ` — ${a.utm_campaign}` : "";

  // Facebook puts fbclid on every link, paid or not, so for Meta only the
  // campaign tag proves an ad.
  if (a.ad_click === "google" || a.ad_click === "microsoft") {
    return `${AD_NAMES[a.ad_click]}${campaign}`;
  }
  if (a.utm_source) {
    const paid = a.utm_medium && PAID_MEDIUMS.test(a.utm_medium) ? " (ad)" : "";
    return `${a.utm_source}${paid}${campaign}`;
  }
  if (a.ad_click) return AD_NAMES[a.ad_click];
  if (a.referrer) {
    const engine = a.referrer.match(/^(google|bing|duckduckgo|yahoo|ecosia|yandex)\.|\.(yahoo)\./);
    if (engine) {
      const name = engine[1] ?? engine[2];
      return `${name[0].toUpperCase()}${name.slice(1)} search`;
    }
    return a.referrer;
  }
  return "Direct";
}
