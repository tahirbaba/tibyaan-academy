import { NextRequest, NextResponse, after } from "next/server";
import { requireDbAdmin as requireAdmin } from "@/lib/db-role";
import { sendFailureAlert } from "@/lib/alerts";
import { cleanAttribution } from "@/lib/attribution";
import { isSiteLocale } from "@/lib/site-config";
import { listEnquiries, saveEnquiry, type Enquiry } from "@/lib/enquiries/store";
import { notifyEnquiry } from "@/lib/enquiries/notify";
import { checkContact } from "@/lib/enquiries/contact";
import { ENQUIRY_COUNTRIES } from "@/lib/enquiries/countries";
import { internationalNumber } from "@/lib/enquiries/phone";
import { checkTrialTime, withTrialTime } from "@/lib/enquiries/trial-time";

/** Longest value the database column accepts, per required field. */
const REQUIRED = { name: 255, email: 255, whatsapp: 50, country: 100, course: 100, plan: 50 } as const;

export async function POST(req: NextRequest) {
  let enquiry: Enquiry;
  let attribution;
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const field = (key: keyof typeof REQUIRED) =>
      typeof body[key] === "string" ? body[key].trim() : "";

    for (const [key, max] of Object.entries(REQUIRED) as [keyof typeof REQUIRED, number][]) {
      if (!field(key)) {
        return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
      }
      if (field(key).length > max) {
        return NextResponse.json({ error: `${key} is too long` }, { status: 400 });
      }
    }
    const contact = await checkContact({
      email: field("email"),
      whatsapp: field("whatsapp"),
      country: ENQUIRY_COUNTRIES.get(field("country"))?.iso,
    });
    const trial = body.trialAt ? checkTrialTime(body.trialAt, body.timeZone) : null;
    const time = Boolean(body.trialAt) && !trial;
    if ("problems" in contact || time) {
      const problems = "problems" in contact ? contact.problems : {};
      return NextResponse.json({ problems: { ...problems, ...(time && { time }) } }, { status: 400 });
    }
    enquiry = {
      name: field("name"),
      ...contact,
      country: field("country"),
      course: field("course"),
      plan: field("plan"),
      message: withTrialTime(
        typeof body.message === "string" ? body.message.trim().slice(0, 5000) || null : null,
        trial
      ),
      locale: typeof body.locale === "string" && isSiteLocale(body.locale) ? body.locale : "en",
    };
    attribution = cleanAttribution(body.attribution);
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    await saveEnquiry(enquiry, attribution);
  } catch (error) {
    // A family tried to reach the academy and could not. Someone must know.
    await sendFailureAlert({
      source: "api/enrollment-requests",
      summary: "An enquiry could NOT be saved — the visitor was asked to try again",
      error,
    });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }

  // After the reply, so the family is not kept waiting for our mail provider.
  after(() => notifyEnquiry(enquiry, attribution));
  return NextResponse.json({ success: true });
}

// Admin only: this returns every lead — name, email, WhatsApp number, country.
export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const enquiries = await listEnquiries(200);
    return NextResponse.json({
      // Older ones were saved as typed, many without a calling code.
      requests: enquiries.map((e) => ({
        ...e,
        whatsapp_international: internationalNumber(e.whatsapp, ENQUIRY_COUNTRIES.get(e.country)?.iso),
      })),
    });
  } catch (error) {
    // Not an empty list: "no enquiries yet" would be believed.
    console.error("Enrollment requests fetch error:", error);
    return NextResponse.json({ error: "Could not load enquiries" }, { status: 500 });
  }
}
