import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { requireDbAdmin } from "@/lib/db-role";
import { googleSignInUrl, googleStatus } from "@/lib/seo/google-auth";
import { SITE_URL } from "@/lib/site-config";
import { STATE_COOKIE, STATE_PATH } from "./state";

/** Sends the admin to Google to give read-only access. Opened from the Growth page. */
export async function GET() {
  const auth = await requireDbAdmin();
  // The page itself knows how to ask for a sign-in; a bare 401 would not help.
  if (!auth.ok || !(await googleStatus()).canSignIn) return NextResponse.redirect(`${SITE_URL}/en/admin/growth`);

  const state = randomBytes(24).toString("base64url");
  const response = NextResponse.redirect(googleSignInUrl(state));
  response.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: SITE_URL.startsWith("https:"),
    // "strict" would keep it back when Google sends the browser here again.
    sameSite: "lax",
    path: STATE_PATH,
    maxAge: 600,
  });
  return response;
}
