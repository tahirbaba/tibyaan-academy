import { NextRequest, NextResponse } from "next/server";
import { verifyStandardWebhook } from "@/lib/email/standard-webhook";
import { authEmailLink, buildAuthEmail, localeFromRedirect, type AuthEmailKind } from "@/lib/email/auth-emails";
import { sendTrackedEmail } from "@/lib/email/tracked-send";
import { sendFailureAlert } from "@/lib/alerts";

/**
 * Supabase Auth "Send Email" hook.
 *
 * When this hook is enabled in Supabase (Authentication → Hooks → Send Email →
 * HTTPS, URL https://tibyaanacademy.com/api/auth/email-hook), Supabase stops
 * sending auth mail itself and calls this route instead. We then:
 *   - build the email with a link on OUR domain (not *.supabase.co),
 *   - send it through sendTrackedEmail, so it lands in email_events and a
 *     refused send alerts support.
 *
 * Until SEND_EMAIL_HOOK_SECRET is set on Vercel AND the hook is switched on in
 * Supabase, nothing calls this and Supabase keeps sending via SMTP — so
 * deploying this changes nothing by itself. Turn-on steps: docs/HANDOFF.md.
 *
 * Any failure returns an error to Supabase, which then shows the user
 * "error sending email" instead of pretending the mail went out.
 */

type HookPayload = {
  user?: { id?: string; email?: string };
  email_data?: {
    token_hash?: string;
    redirect_to?: string;
    email_action_type?: string;
  };
};

const SUPPORTED: Record<string, AuthEmailKind> = {
  signup: "signup",
  recovery: "recovery",
};

function hookError(status: number, message: string) {
  return NextResponse.json({ error: { http_code: status, message } }, { status });
}

export async function POST(request: NextRequest) {
  const secret = process.env.SEND_EMAIL_HOOK_SECRET;
  if (!secret) {
    await sendFailureAlert({
      source: "/api/auth/email-hook",
      summary: "The Supabase Send Email hook was called but SEND_EMAIL_HOOK_SECRET is not set — no auth email was sent.",
      error: new Error("SEND_EMAIL_HOOK_SECRET missing"),
    });
    return hookError(500, "Email hook is not configured");
  }

  const raw = await request.text();
  const check = verifyStandardWebhook(
    raw,
    {
      id: request.headers.get("webhook-id"),
      timestamp: request.headers.get("webhook-timestamp"),
      signature: request.headers.get("webhook-signature"),
    },
    secret,
  );
  if (!check.ok) return hookError(401, `Invalid signature: ${check.reason}`);

  let payload: HookPayload;
  try {
    payload = JSON.parse(raw);
  } catch {
    return hookError(400, "Body is not JSON");
  }

  const to = payload.user?.email;
  const action = payload.email_data?.email_action_type ?? "";
  const tokenHash = payload.email_data?.token_hash;
  const kind = SUPPORTED[action];

  if (!kind) {
    // This platform only uses confirm-signup and password reset. Anything else
    // (magic link, invite, email change) would need its own link and copy; it
    // fails loudly rather than sending a wrong email.
    await sendFailureAlert({
      source: "/api/auth/email-hook",
      summary: `Supabase asked for a "${action}" email, which the hook does not build — it was not sent.`,
      error: new Error(`unsupported email_action_type: ${action}`),
      context: { userId: payload.user?.id },
    });
    return hookError(422, `Unsupported email type: ${action}`);
  }
  if (!to || !tokenHash) return hookError(400, "Missing recipient or token");

  const link = authEmailLink(kind, tokenHash, localeFromRedirect(payload.email_data?.redirect_to));
  const { subject, html, text } = buildAuthEmail(kind, link);

  const result = await sendTrackedEmail({
    to,
    subject,
    html,
    text,
    type: kind === "recovery" ? "password_reset" : "verification",
    userId: null, // auth.users id; the app's users row may not exist yet at signup
  });

  // sendTrackedEmail has already recorded and alerted on a refusal.
  if (!result.ok) return hookError(502, `Email not sent: ${result.reason}`);
  return NextResponse.json({});
}
