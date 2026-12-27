"use client";

import { sendGAEvent } from "@next/third-parties/google";
import { trackPixelEvent } from "@/lib/ad-pixels";

/**
 * GA4 custom events. No-ops when NEXT_PUBLIC_GA_ID is unset (local dev,
 * preview builds) because the gtag script is never injected there.
 */

/**
 * Whether GA is actually loaded on this page.
 *
 * Deliberately NOT `process.env.NEXT_PUBLIC_GA_ID`. This module is a client
 * module, so that variable is inlined at BUILD time — but the <GoogleAnalytics>
 * tag is rendered by a server component and reads the variable at REQUEST time.
 * If the id is set in the environment after the build, the script loads and
 * pageviews are recorded while every custom event is silently dropped.
 * Checking for the dataLayer the script itself creates keeps the two in step.
 */
function gaReady(): boolean {
  return (
    typeof window !== "undefined" &&
    Array.isArray((window as { dataLayer?: unknown[] }).dataLayer)
  );
}

function track(name: string, params: Record<string, string | number>) {
  if (!gaReady()) return;
  try {
    sendGAEvent("event", name, params);
  } catch {
    // Analytics must never break a user action.
  }
}

/** Fired from every WhatsApp button or link. */
export function trackWhatsAppClick(pageLocale: string, pagePath: string) {
  track("whatsapp_click", { page_locale: pageLocale, page_path: pagePath });
  trackPixelEvent("contact");
}

/**
 * Fired when the enrollment form is submitted.
 *
 * This is the key event in GA4, the conversion to import into Google Ads and
 * the event the weekly report counts (src/lib/seo/visits.ts). One name only: a
 * second one would count every enquiry twice.
 */
export function trackEnrollmentSubmit(country: string, course: string) {
  track("enrollment_submit", { country, course });
  trackPixelEvent("lead");
}

/** Fired when a new student finishes onboarding, by email or by Google. */
export function trackSignUp() {
  track("sign_up", {});
  trackPixelEvent("signup");
}
