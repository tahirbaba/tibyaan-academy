import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { getDashboardPath } from "@/lib/auth/get-dashboard-path";
import { getUserById } from "@/lib/db/queries";
import { routing } from "@/i18n/routing";
import { sendFailureAlert } from "@/lib/alerts";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const rawLocale = searchParams.get("locale");
  const locale = rawLocale && (routing.locales as readonly string[]).includes(rawLocale) ? rawLocale : "ur";
  // Only one follow-on page is allowed, by name — never a URL from the query
  // string, which would make this an open redirect.
  const next = searchParams.get("next") === "reset-password" ? "reset-password" : null;

  // A password-reset email links straight here with a one-time token_hash
  // (see the recovery email template in Supabase), so the link in the email is
  // on tibyaanacademy.com. A link to *.supabase.co from a tibyaanacademy.com
  // sender is what Gmail flagged as "might be dangerous".
  const tokenHash = searchParams.get("token_hash");
  // The confirm-signup and change-email templates use the same shape
  // (token_hash + type), so confirmation links also stay on our domain.
  const rawType = searchParams.get("type");
  const otpType =
    rawType === "recovery" || rawType === "signup" || rawType === "email" || rawType === "email_change"
      ? rawType
      : null;

  if (code || (tokenHash && otpType)) {
    const supabase = await createClient();
    const { error } = code
      ? await supabase.auth.exchangeCodeForSession(code)
      : await supabase.auth.verifyOtp({ type: otpType!, token_hash: tokenHash! });
    const isRecovery = !code && otpType === "recovery";

    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user && (next === "reset-password" || isRecovery)) {
        return NextResponse.redirect(new URL(`/${locale}/reset-password`, origin));
      }

      if (user) {
        const metadataRole = user.user_metadata?.role as string | undefined;

        // Check if user exists in our DB (completed onboarding)
        // A failed lookup must not read as "new user": that used to send an
        // existing student back to onboarding whenever the database hiccuped.
        let dbUser: Awaited<ReturnType<typeof getUserById>> | null = null;
        let lookupFailed = false;
        try {
          dbUser = await getUserById(user.id);
        } catch (error) {
          lookupFailed = true;
          await sendFailureAlert({
            source: "/api/auth/callback",
            summary: "User lookup failed after sign-in — the user was sent on by their metadata role instead.",
            error,
            context: { userId: user.id },
          });
        }

        if (!dbUser && !lookupFailed && user.user_metadata?.needs_onboarding !== false) {
          // New user — send to onboarding
          return NextResponse.redirect(
            new URL(`/${locale}/onboarding`, origin)
          );
        }

        // Sync role from Neon DB to Supabase metadata (same as login)
        const dbRole = dbUser?.role;
        if (dbRole && dbRole !== metadataRole) {
          await supabase.auth.updateUser({
            data: { role: dbRole, needs_onboarding: false },
          });
        } else if (user.user_metadata?.needs_onboarding !== false) {
          await supabase.auth.updateUser({
            data: { needs_onboarding: false },
          });
        }

        const dashboardPath = await getDashboardPath(
          user.id,
          locale,
          dbRole || metadataRole
        );
        return NextResponse.redirect(new URL(dashboardPath, origin));
      }
    }
  }

  // Auth error — redirect to login
  return NextResponse.redirect(new URL(`/${locale}/login`, request.url));
}
