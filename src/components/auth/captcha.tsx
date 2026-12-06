"use client";

import { useEffect, useRef } from "react";

/**
 * Cloudflare Turnstile, for Supabase Auth's bot protection.
 *
 * Renders inside a <form>; Turnstile adds a hidden `cf-turnstile-response`
 * field, which the server actions pass to Supabase as `captchaToken`.
 *
 * Rendered only when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set. Order matters:
 * deploy with the site key FIRST, then switch captcha on in Supabase. If
 * Supabase requires a captcha while this renders nothing, every email login,
 * signup and password reset fails.
 *
 * A token works once. After a failed attempt the form re-mounts this
 * component (change its `key`) to get a fresh one.
 */
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  remove: (id: string) => void;
};

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<Turnstile> | null = null;

function loadTurnstile(): Promise<Turnstile> {
  const w = window as unknown as { turnstile?: Turnstile };
  if (w.turnstile) return Promise.resolve(w.turnstile);
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT_SRC;
    s.async = true;
    s.onload = () => (w.turnstile ? resolve(w.turnstile) : reject(new Error("turnstile missing")));
    s.onerror = () => {
      loading = null;
      reject(new Error("turnstile script failed to load"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

export function Captcha({ locale }: { locale?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !ref.current) return;
    let id: string | null = null;
    let api: Turnstile | null = null;
    let cancelled = false;
    loadTurnstile()
      .then((t) => {
        if (cancelled || !ref.current) return;
        api = t;
        id = t.render(ref.current, {
          sitekey: TURNSTILE_SITE_KEY,
          language: locale ?? "auto",
          appearance: "interaction-only",
        });
      })
      .catch((err) => console.error("[captcha]", err));
    return () => {
      cancelled = true;
      if (api && id) api.remove(id);
    };
  }, [locale]);

  if (!TURNSTILE_SITE_KEY) return null;
  return <div ref={ref} className="flex justify-center" />;
}
