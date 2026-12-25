"use client";

import { isCampaignVisit, readAttribution, type Attribution } from "@/lib/attribution";

/**
 * Remembers where this visitor came from until they enquire.
 *
 * Held in memory for the visit. Written to the browser's storage only after
 * the visitor accepts cookies, because UK and EU law asks for consent before a
 * site stores anything it does not strictly need.
 */
const KEY = "tibyaan_source";
const KEEP_MS = 90 * 24 * 60 * 60 * 1000;

let current: Attribution | null = null;

function readStored(): Attribution | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const { at, data } = JSON.parse(raw) as { at: number; data: Attribution };
    return Date.now() - at < KEEP_MS ? data : null;
  } catch {
    return null; // storage blocked or unreadable: treat as a first visit
  }
}

/** Call once per page load. A new ad click replaces what was remembered. */
export function captureAttribution(): void {
  if (current) return;
  const visit = readAttribution(
    new URL(window.location.href),
    document.referrer,
    window.location.hostname
  );
  current = isCampaignVisit(visit) ? visit : (readStored() ?? visit);
}

/** Call when the visitor accepts marketing cookies. */
export function rememberAttribution(): void {
  if (!current) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data: current }));
  } catch {
    // Storage blocked. The visit still counts, it just will not survive a reload.
  }
}

export function forgetAttribution(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Storage blocked, so there is nothing stored to remove.
  }
}

export function currentAttribution(): Attribution | null {
  return current;
}
