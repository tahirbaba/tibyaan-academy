import { MAIL_FROM, SITE_URL, SUPPORT_EMAIL } from "@/lib/site-config";
import { sendFailureAlert } from "@/lib/alerts";
import { sourceLabel, type Attribution } from "@/lib/attribution";
import { enquiriesInLastHour, type Enquiry } from "./store";
import { googleCalendarLink, readTrialTime, trialTimeForAcademy } from "./trial-time";

/**
 * Emails the academy the moment a family enquires.
 *
 * Nothing used to: an enquiry sat in a table until somebody happened to open
 * the admin page. Families ask several academies at once and the first to
 * answer usually teaches the child.
 */

/**
 * Past this many in an hour it is a bot, not families. The rest are still saved
 * but not emailed, because the same mail account sends every student's
 * verification link and a flood would use up its daily allowance.
 */
const MAX_EMAILS_PER_HOUR = 20;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Never throws: the enquiry is already saved when this runs. */
export async function notifyEnquiry(e: Enquiry, attribution: Attribution | null): Promise<void> {
  try {
    const recent = await enquiriesInLastHour();
    if (recent > MAX_EMAILS_PER_HOUR) {
      // A small window, not one exact count: two arriving together both see 22.
      if (recent <= MAX_EMAILS_PER_HOUR + 3) {
        await sendFailureAlert({
          source: "enquiries",
          summary: `More than ${MAX_EMAILS_PER_HOUR} enquiries in an hour — probably a bot. Emails paused, enquiries are still saved.`,
          context: { seeThem: `${SITE_URL}/en/admin/enrollment-requests` },
        });
      }
      return;
    }

    const key = process.env.RESEND_API_KEY;
    if (!key) throw new Error("RESEND_API_KEY is not set");

    const digits = e.whatsapp.replace(/\D/g, "");
    const { message, trial } = readTrialTime(e.message);
    const calendar =
      trial &&
      googleCalendarLink({
        title: `Free trial: ${e.name}, ${e.course}`,
        details: `${e.country}, WhatsApp ${e.whatsapp}\nhttps://wa.me/${digits}`,
        at: trial.at,
        guest: e.email,
      });
    const rows: [string, string][] = [
      ["Name", e.name],
      ["WhatsApp", e.whatsapp],
      ["Email", e.email],
      ["Country", e.country],
      ["Course", e.course],
      ["Plan", e.plan === "plan1" ? "Human teacher + AI" : "AI only"],
      ["Language", e.locale.toUpperCase()],
      ["Free trial", trial ? trialTimeForAcademy(trial) : "As soon as possible"],
      ["Message", message || "—"],
      ["Came from", sourceLabel(attribution)],
    ];
    const adminUrl = `${SITE_URL}/en/admin/enrollment-requests`;

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: MAIL_FROM,
        to: SUPPORT_EMAIL,
        reply_to: e.email,
        subject: `New enquiry: ${e.name} — ${e.course} (${e.country})`.replace(/[\r\n]+/g, " "),
        text: [
          ...rows.map(([k, v]) => `${k}: ${v}`),
          "",
          `WhatsApp: https://wa.me/${digits}`,
          ...(calendar ? [`Put it in Google Calendar: ${calendar}`] : []),
          `All enquiries: ${adminUrl}`,
        ].join("\n"),
        html: `<div style="font-family:Arial,sans-serif;max-width:520px">
<h2 style="color:#1B4332">New enquiry</h2>
<table style="border-collapse:collapse">${rows
          .map(
            ([k, v]) =>
              `<tr><td style="padding:6px 12px 6px 0;color:#666;vertical-align:top">${k}</td><td style="padding:6px 0"><strong>${escapeHtml(v)}</strong></td></tr>`
          )
          .join("")}</table>
<p style="margin-top:16px"><a href="https://wa.me/${digits}">Answer on WhatsApp</a>${calendar ? ` &nbsp;|&nbsp; <a href="${escapeHtml(calendar)}">Put it in Google Calendar</a>` : ""} &nbsp;|&nbsp; <a href="${adminUrl}">All enquiries</a></p>
<p style="color:#666;font-size:13px">Replying to this email writes to the family directly.</p>
</div>`,
      }),
    });
    if (!response.ok) {
      throw new Error(`Resend refused the email (HTTP ${response.status}): ${(await response.text()).slice(0, 300)}`);
    }
  } catch (error) {
    await sendFailureAlert({
      source: "enquiries",
      summary: "A new enquiry was saved but its email could not be sent — check the admin page",
      error,
      context: { seeIt: `${SITE_URL}/en/admin/enrollment-requests` },
    });
  }
}
