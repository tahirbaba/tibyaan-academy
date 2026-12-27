import { SITE_URL } from "@/lib/site-config";
import { routing } from "@/i18n/routing";

/**
 * Auth emails (confirm signup, reset password) built and sent by us, through
 * the Supabase "Send Email" hook (src/app/api/auth/email-hook/route.ts), so
 * that every one is recorded in email_events by sendTrackedEmail and its link
 * points at tibyaanacademy.com — never at *.supabase.co, which Gmail flagged.
 *
 * Same design as docs/email-templates/*.html (those stay as the fallback for
 * when the hook is switched off and Supabase sends through SMTP itself).
 */

export type AuthEmailKind = "signup" | "recovery";

export const AUTH_EMAIL_SUBJECTS: Record<AuthEmailKind, string> = {
  signup: "Confirm your email — Tibyaan Academy",
  recovery: "Reset your Tibyaan Academy password",
};

/**
 * The locale to land on after the link, taken from the redirect the app asked
 * for (login/actions.ts puts ?locale= on it). Only a known locale on our own
 * site is believed; anything else falls back to English.
 */
export function localeFromRedirect(redirectTo: string | undefined | null): string {
  if (!redirectTo) return "en";
  try {
    const url = new URL(redirectTo);
    const site = new URL(SITE_URL);
    const ours = url.hostname === site.hostname || url.hostname.endsWith(".vercel.app") || url.hostname === "localhost";
    const loc = url.searchParams.get("locale");
    if (ours && loc && (routing.locales as readonly string[]).includes(loc)) return loc;
  } catch {
    // not a URL — fall through
  }
  return "en";
}

/** The link in the email: our callback, which verifies the one-time token_hash. */
export function authEmailLink(kind: AuthEmailKind, tokenHash: string, locale: string): string {
  const url = new URL("/api/auth/callback", SITE_URL);
  url.searchParams.set("locale", locale);
  url.searchParams.set("token_hash", tokenHash);
  url.searchParams.set("type", kind);
  return url.toString();
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function buildAuthEmail(kind: AuthEmailKind, link: string): { subject: string; html: string; text: string } {
  const copy =
    kind === "recovery"
      ? {
          intro:
            "We received a request to reset the password for your Tibyaan Academy account. Click below to choose a new password.",
          button: "Reset my password",
          note: "This link works once and expires soon. If you did not ask for this, you can ignore this email — your password stays the same.",
        }
      : {
          intro: "Welcome to Tibyaan Academy! Please confirm your email address to finish creating your account.",
          button: "Confirm my email",
          note: "If you did not sign up for Tibyaan Academy, you can ignore this email.",
        };

  const href = escapeHtml(link);
  const html = `<div style="background:#f6f4ee;padding:32px 12px;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e7e2d3;">
    <tr><td style="background:#1B4332;padding:22px 28px;">
      <span style="color:#C9A84C;font-size:20px;font-weight:bold;">Tibyaan Academy</span><br>
      <span style="color:#d9e6df;font-size:12px;">Quran &amp; Islamic Sciences — online</span>
    </td></tr>
    <tr><td style="padding:28px;color:#1f2a24;font-size:15px;line-height:1.6;">
      <p style="margin:0 0 12px;">Assalamu Alaikum,</p>
      <p style="margin:0 0 20px;">${escapeHtml(copy.intro)}</p>
      <p style="margin:0 0 24px;text-align:center;">
        <a href="${href}" style="display:inline-block;background:#1B4332;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 28px;border-radius:999px;">${escapeHtml(copy.button)}</a>
      </p>
      <p style="margin:0 0 8px;font-size:13px;color:#5b6b62;">${escapeHtml(copy.note)}</p>
      <p style="margin:0;font-size:12px;color:#8a978f;word-break:break-all;">If the button does not work, copy this link into your browser:<br>${href}</p>
    </td></tr>
    <tr><td style="padding:16px 28px;background:#faf8f2;font-size:12px;color:#8a978f;">Tibyaan Academy · tibyaanacademy.com</td></tr>
  </table>
</div>`;

  const text = [
    "Assalamu Alaikum,",
    "",
    copy.intro,
    "",
    `${copy.button}: ${link}`,
    "",
    copy.note,
    "",
    "Tibyaan Academy · tibyaanacademy.com",
  ].join("\n");

  return { subject: AUTH_EMAIL_SUBJECTS[kind], html, text };
}
