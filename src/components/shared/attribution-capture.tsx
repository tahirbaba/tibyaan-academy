"use client";

import { useEffect } from "react";
import { captureAttribution } from "@/lib/attribution-client";

/** Notes how the visitor arrived, before they click on to a second page. */
export function AttributionCapture() {
  useEffect(() => captureAttribution(), []);
  return null;
}
