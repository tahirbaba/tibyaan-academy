"use client";

import { forgetAttribution, rememberAttribution } from "@/lib/attribution-client";

/**
 * The visitor's answer to the cookie question.
 *
 * Asked of everyone, not only in the UK and EU: visiting a Quran academy says
 * something about a person's religion, and that is sensitive data in most of
 * the places the academy advertises.
 */
export type Consent = "granted" | "denied";

const KEY = "tibyaan_consent";
const CHANGED = "tibyaan:consent";

/** Set while the visitor is changing an earlier answer from the footer. */
let reopened = false;

export function readConsent(): Consent | null {
  if (reopened) return null;
  try {
    const value = localStorage.getItem(KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    // Storage is blocked, so no answer could be remembered. Treat it as a no
    // rather than ask on every page.
    return "denied";
  }
}

export function subscribeConsent(onChange: () => void): () => void {
  window.addEventListener(CHANGED, onChange);
  return () => window.removeEventListener(CHANGED, onChange);
}

export function saveConsent(consent: Consent): void {
  reopened = false;
  try {
    localStorage.setItem(KEY, consent);
  } catch {
    // Storage blocked: the answer holds for this page only.
  }
  if (consent === "granted") rememberAttribution();
  else forgetAttribution();
  updateGoogleConsent(consent);
  window.dispatchEvent(new Event(CHANGED));
}

/** Footer "Cookie settings": ask again. */
export function reopenConsent(): void {
  reopened = true;
  window.dispatchEvent(new Event(CHANGED));
}

/**
 * ad_personalization is never granted. It is what puts visitors on remarketing
 * lists, and Google does not allow that for religious audiences.
 */
function updateGoogleConsent(consent: Consent): void {
  const gtag = (window as { gtag?: (...args: unknown[]) => void }).gtag;
  gtag?.("consent", "update", {
    ad_storage: consent,
    ad_user_data: consent,
    analytics_storage: consent,
  });
}
