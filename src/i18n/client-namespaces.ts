/**
 * Message namespaces sent to the browser on public pages.
 *
 * The locale layout used to ship EVERY namespace (admin, teacher, kids games…)
 * on every page: ~79 KB of English / ~109 KB of Urdu JSON in each homepage
 * payload. Public pages now get only these; the student, teacher and admin
 * layouts wrap their own provider with all messages.
 *
 * Kept honest by scripts/check-client-namespaces.cjs (runs before every build):
 * a public component using an unlisted namespace fails the build rather than
 * rendering raw keys in production.
 */
export const PUBLIC_CLIENT_NAMESPACES = [
  "aboutPage",
  "auth",
  "cohorts",
  "common",
  "consent",
  "courseDetail",
  "coursesPage",
  "coursesSection",
  "cta",
  "dailyDarsSection",
  "dashboardPreview",
  "enrollmentForm",
  "errorPages",
  "features",
  "footer",
  "groupClassesSection",
  "guides",
  "hero",
  "howItWorks",
  "notifications",
  "onboarding",
  "passwordReset",
  "passwordStrength",
  "pricingPage",
  "pricingTeaser",
  "reviewsSection",
  "socialLinks",
  "stats",
  "teacherCta",
  "teacherVideos",
  "teachersSection",
  "testimonials",
] as const;
