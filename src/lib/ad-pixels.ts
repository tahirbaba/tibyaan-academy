"use client";

/**
 * Meta and TikTok pixels. Loaded only after the visitor accepts cookies, never
 * in a signed-in area, and never at all when their id is not set.
 *
 * They are told THAT something happened (a page, an enquiry, a signup), never
 * which course, which country or who. Google Ads needs no tag of its own: it
 * imports the conversions from GA4.
 */
type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: unknown;
  loaded: boolean;
  version: string;
  disablePushState: boolean;
  allowDuplicatePageViews: boolean;
};

interface TikTok {
  page: () => void;
  track: (event: string) => void;
  [key: string]: unknown;
}

type PixelWindow = Window & {
  fbq?: Fbq;
  _fbq?: Fbq;
  ttq?: TikTok & unknown[];
  TiktokAnalyticsObject?: string;
};

const w = () => window as unknown as PixelWindow;

function addScript(src: string): void {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

function loadMeta(id: string): void {
  if (w().fbq) return;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  // Otherwise the pixel reports every client-side page change by itself,
  // including the ones inside the student dashboard.
  fbq.disablePushState = true;
  // trackPixelPage() reports them instead, and without this Meta drops every
  // PageView after the first one until the visitor reloads.
  fbq.allowDuplicatePageViews = true;
  w().fbq = fbq;
  w()._fbq = fbq;

  // Off: it would read button labels and page metadata on its own.
  fbq("set", "autoConfig", false, id);
  fbq("init", id);
  addScript("https://connect.facebook.net/en_US/fbevents.js");
}

function loadTikTok(id: string): void {
  if (w().ttq) return;
  // TikTok's loader queue: each method records its call until events.js runs.
  const ttq = [] as unknown as TikTok & unknown[];
  for (const method of ["page", "track", "identify", "ready", "enableCookie", "disableCookie"]) {
    ttq[method] = (...args: unknown[]) => ttq.push([method, ...args]);
  }
  const src = "https://analytics.tiktok.com/i18n/pixel/events.js";
  ttq._i = { [id]: Object.assign([], { _u: src }) };
  ttq._t = { [id]: Date.now() };
  ttq._o = { [id]: {} };
  w().TiktokAnalyticsObject = "ttq";
  w().ttq = ttq;
  addScript(`${src}?sdkid=${id}&lib=ttq`);
}

export function loadPixels(ids: { metaPixelId?: string; tiktokPixelId?: string }): void {
  if (ids.metaPixelId) loadMeta(ids.metaPixelId);
  if (ids.tiktokPixelId) loadTikTok(ids.tiktokPixelId);
}

export function trackPixelPage(): void {
  w().fbq?.("track", "PageView");
  w().ttq?.page();
}

const EVENTS = {
  lead: { meta: "Lead", tiktok: "SubmitForm" },
  signup: { meta: "CompleteRegistration", tiktok: "CompleteRegistration" },
  contact: { meta: "Contact", tiktok: "Contact" },
} as const;

/** Does nothing unless the pixels were loaded, i.e. unless consent was given. */
export function trackPixelEvent(event: keyof typeof EVENTS): void {
  w().fbq?.("track", EVENTS[event].meta);
  w().ttq?.track(EVENTS[event].tiktok);
}
