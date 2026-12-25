import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

// eslint-disable-next-line @typescript-eslint/no-require-imports
const withPWA = require("next-pwa")({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development",
});

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "origin-when-cross-origin" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  // microphone=(self): the Tajweed Checker records the student's recitation.
  // With microphone=() the browser refused the mic on every page, so the
  // checker could never record (verified on the live site, Dec 2026).
  // Same-origin only; embedded third-party frames still get no microphone.
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" },
  // Report-Only: the browser enforces nothing, it only reports what this
  // policy WOULD block. Watch the reports (Sentry, or the browser console)
  // for a few weeks, add any legitimate origin that shows up, and only then
  // rename the header to Content-Security-Policy. Switching straight to an
  // enforced policy risks blanking captcha, payments or analytics silently.
  { key: "Content-Security-Policy-Report-Only", value: buildCsp() },
];

/** Sentry's CSP report endpoint, derived from the public DSN when present. */
function cspReportUri(): string | null {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn) return null;
  try {
    const u = new URL(dsn);
    const projectId = u.pathname.replace(/\//g, "");
    return `${u.protocol}//${u.host}/api/${projectId}/security/?sentry_key=${u.username}`;
  } catch {
    return null;
  }
}

function buildCsp(): string {
  const directives = [
    "default-src 'self'",
    // 'unsafe-inline' is needed until Next's inline bootstrap scripts carry nonces.
    "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://www.googletagmanager.com https://va.vercel-scripts.com https://connect.facebook.net https://analytics.tiktok.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob: https:",
    "connect-src 'self' https: wss:",
    "frame-src 'self' https://challenges.cloudflare.com https://www.youtube.com https://www.youtube-nocookie.com https://js.stripe.com https://checkout.stripe.com",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'self'",
  ];
  const report = cspReportUri();
  if (report) directives.push(`report-uri ${report}`);
  return directives.join("; ");
}

const nextConfig: NextConfig = {
  reactCompiler: true,
  compress: true,
  poweredByHeader: false,
  /**
   * Force the poster fonts into every function bundle that renders a poster.
   *
   * poster.tsx reads them with path.join(process.cwd(), "src/assets/fonts", …),
   * a dynamic path Next's file tracing cannot follow — so a route that renders
   * a poster gets a bundle with no font files, readFile throws, and the poster
   * fails. The /api/og/dars route happened to work; the content-review route
   * (which stores the poster on approval) is a different bundle and did not,
   * which is why the first dars in four months published with no stored poster.
   *
   * Listing the fonts here traces them into these routes explicitly. NOTE: this
   * is the hypothesised fix — it is not confirmed until the re-generate
   * endpoint reports a real error naming the fonts, or a stored poster appears.
   */
  outputFileTracingIncludes: {
    "/api/admin/content-review": ["./src/assets/fonts/**"],
    "/api/admin/dars/[slug]/regenerate-poster": ["./src/assets/fonts/**"],
    "/[locale]/opengraph-image": ["./src/assets/og/**"],
    "/[locale]/twitter-image": ["./src/assets/og/**"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      // Task 7: Blog fix — redirect /blog to /dars so content is always visible
      {
        source: "/:locale/blog",
        destination: "/:locale/dars",
        permanent: true,
      },
      // The student recordings pages were merged into one. /student/recordings
      // rendered only teacher uploads and was linked from nowhere, so students
      // never saw them; /student/class-recordings now shows both sources.
      // Redirected rather than dropped so any existing link keeps working.
      // Addresses people guess or older links use. Each points at the page
      // that exists, instead of a 404 (Search Console listed 72 not-found).
      ...[
        ["/:locale(ur|ar|en|fr|id)/home", "/:locale"],
        ["/:locale(ur|ar|en|fr|id)/nazra", "/:locale/courses/nazra-quran"],
        ["/:locale(ur|ar|en|fr|id)/hifz", "/:locale/courses/hifz-quran"],
        ["/:locale(ur|ar|en|fr|id)/arabic", "/:locale/courses/arabic-language"],
        ["/:locale(ur|ar|en|fr|id)/aalim", "/:locale/courses/aalim-course"],
        ["/:locale(ur|ar|en|fr|id)/course/:slug", "/:locale/courses/:slug"],
        ["/:locale(ur|ar|en|fr|id)/group-class", "/:locale/group-classes"],
        ["/:locale(ur|ar|en|fr|id)/privacy-policy", "/:locale/privacy"],
        ["/:locale(ur|ar|en|fr|id)/terms-of-service", "/:locale/terms"],
        ["/:locale(ur|ar|en|fr|id)/register", "/:locale/signup"],
        ["/:locale(ur|ar|en|fr|id)/sign-up", "/:locale/signup"],
        ["/:locale(ur|ar|en|fr|id)/signin", "/:locale/login"],
        ["/:locale(ur|ar|en|fr|id)/sign-in", "/:locale/login"],
        ["/index.html", "/"],
      ].map(([source, destination]) => ({ source, destination, permanent: true })),
      {
        source: "/:locale/student/recordings",
        destination: "/:locale/student/class-recordings",
        permanent: true,
      },
    ];
  },
};

/**
 * Fail the production build when NEXT_PUBLIC_SITE_URL is missing or malformed.
 *
 * It builds every canonical, hreflang, og:url, sitemap and share link. Without
 * it a build used to fall back silently to http://localhost:3000 and ship that
 * in every page — a silent wrong domain is worse than a failed build.
 * On Vercel it must also be an https origin that is not localhost.
 */
function assertSiteUrl(): void {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const fix =
    "Set NEXT_PUBLIC_SITE_URL to the public origin (e.g. https://tibyaanacademy.com) " +
    "for this environment — in Vercel: Settings → Environment Variables, for both " +
    "Production and Preview.";

  if (!raw) throw new Error(`NEXT_PUBLIC_SITE_URL is not set. ${fix}`);

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`NEXT_PUBLIC_SITE_URL is not a valid URL: "${raw}". ${fix}`);
  }

  if (url.pathname.replace(/\/+$/, "") !== "" || url.search || url.hash) {
    throw new Error(
      `NEXT_PUBLIC_SITE_URL must be an origin only, with no path, query or hash: "${raw}". ${fix}`
    );
  }

  if (process.env.VERCEL) {
    const local = ["localhost", "127.0.0.1", "0.0.0.0", "[::1]"].includes(url.hostname);
    if (url.protocol !== "https:" || local) {
      throw new Error(
        `NEXT_PUBLIC_SITE_URL on Vercel must be an https public origin, got "${raw}". ${fix}`
      );
    }
  }
}


/**
 * Fail the build when a translation key used in the app is missing from any
 * locale file. A missing key rendered as a raw key on live pages for months;
 * the build passed because a missing message only shows at render time.
 * Static keys only - dynamic call sites are listed in
 * docs/phase-20-i18n-blind-spots.md.
 */
let translationsChecked = false;
function assertTranslations(): void {
  // Next loads this config more than once per build; check once per process.
  if (translationsChecked) return;
  translationsChecked = true;

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { execFileSync } = require("node:child_process");
  try {
    execFileSync(process.execPath, ["scripts/check-i18n.mjs"], { stdio: "inherit" });
  } catch {
    throw new Error(
      "Translation check failed - see the missing keys above. " +
        "Every key used in the app must exist in all five locale files."
    );
  }
}
export default function config(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD) {
    assertSiteUrl();
    assertTranslations();
  }
  // In development the dev server calls this too, so a missing key is caught
  // on the machine that introduced it rather than in production.
  if (phase === PHASE_DEVELOPMENT_SERVER) assertTranslations();
  return withNextIntl(withPWA(nextConfig));
}
