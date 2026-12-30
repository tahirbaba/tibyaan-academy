import { NextRequest, NextResponse } from "next/server";
import { sendFailureAlert } from "@/lib/alerts";
import { requireDbAdmin } from "@/lib/db-role";
import { finishGoogleSignIn } from "@/lib/seo/google-auth";
import { SITE_URL } from "@/lib/site-config";
import { STATE_COOKIE, STATE_PATH } from "../state";

export const maxDuration = 60;

type Outcome = "done" | "cancelled" | "expired" | "failed";

/** Google sends the admin back here with a code, or with a refusal. */
export async function GET(request: NextRequest) {
  const back = (outcome: Outcome) => {
    const response = NextResponse.redirect(`${SITE_URL}/en/admin/growth?google=${outcome}`);
    response.cookies.set(STATE_COOKIE, "", { path: STATE_PATH, maxAge: 0 });
    return response;
  };

  const auth = await requireDbAdmin();
  if (!auth.ok) return back("expired");

  const params = request.nextUrl.searchParams;
  const state = request.cookies.get(STATE_COOKIE)?.value;
  if (!state || params.get("state") !== state) return back("expired");

  const code = params.get("code");
  if (!code) return back("cancelled");

  try {
    await finishGoogleSignIn(code, auth.user.id);
    return back("done");
  } catch (error) {
    await sendFailureAlert({
      source: "/api/admin/growth/google/callback",
      summary: "Google access could not be saved",
      error,
    });
    return back("failed");
  }
}
