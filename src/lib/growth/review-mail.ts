import { sendFailureAlert } from "@/lib/alerts";
import { MAIL_FROM, SITE_URL, SUPPORT_EMAIL } from "@/lib/site-config";

/**
 * Tells the academy that something waits for its approval.
 *
 * Articles and lessons used to go into the review queue without a word, and a
 * lesson nobody knows about is a lesson nobody reads. The owner's rule: every
 * approval we need is announced by email.
 */
export interface ReviewItem {
  type: "dars" | "blog";
  slug: string;
  title: string;
  locale: string;
}

export type MailResult = { emailed: true } | { emailed: false; reason: string };

const LANGUAGES: Record<string, string> = {
  en: "English", ur: "Urdu", ar: "Arabic", fr: "French", id: "Indonesian",
};

export const reviewUrl = (item: Pick<ReviewItem, "type" | "slug">) =>
  `${SITE_URL}/en/admin/content-review?type=${item.type}&slug=${encodeURIComponent(item.slug)}`;

const kind = (type: ReviewItem["type"]) => (type === "dars" ? "dars" : "article");

const escapeHtml = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

async function send(subject: string, text: string, html: string): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY is not set");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: MAIL_FROM,
      to: SUPPORT_EMAIL,
      subject: subject.replace(/[\r\n]+/g, " "),
      text,
      html: `<div style="font-family:Arial,sans-serif;max-width:560px;color:#222;line-height:1.5">${html}</div>`,
    }),
  });
  if (!response.ok) {
    throw new Error(`Resend refused the email (HTTP ${response.status}): ${(await response.text()).slice(0, 300)}`);
  }
}

const button = (url: string) =>
  `<p style="margin:20px 0"><a href="${url}" style="background:#1B4332;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none">Kholein aur faisla karein</a></p>`;

/** Never throws: the draft is already saved when this runs. */
export async function mailReviewNeeded(
  item: ReviewItem & { notes: string; revised?: boolean }
): Promise<MailResult> {
  const url = reviewUrl(item);
  const heading = item.revised
    ? `Aap ke note ke mutabiq ${kind(item.type)} dobara likh diya gaya hai`
    : `Naya ${kind(item.type)} aap ki manzoori ka intezar kar raha hai`;
  const footer =
    "Jab tak aap Approve na karein, yeh site par nazar nahi aayega. Tabdeeli chahiye to Revise dabayein aur ek line likh dein.";
  try {
    await send(
      `Approval chahiye: ${item.revised ? "dobara likha gaya" : "naya"} ${kind(item.type)} — ${item.title}`,
      [heading, "", item.title, `Zaban: ${LANGUAGES[item.locale] ?? item.locale}`, "", item.notes, "", `Kholein: ${url}`, "", footer].join("\n"),
      `<h2 style="color:#1B4332;font-size:18px">${heading}</h2>
<p dir="auto" style="font-size:17px"><strong>${escapeHtml(item.title)}</strong></p>
<p>Zaban: ${LANGUAGES[item.locale] ?? escapeHtml(item.locale)}</p>
<div dir="auto" style="background:#fff8e6;border:1px solid #f0dca8;border-radius:8px;padding:12px;white-space:pre-line">${escapeHtml(item.notes)}</div>
${button(url)}<p style="color:#666;font-size:13px">${footer}</p>`
    );
    return { emailed: true };
  } catch (error) {
    await sendFailureAlert({
      source: "growth:review-mail",
      summary: `A ${kind(item.type)} waits for approval, but the email about it could not be sent`,
      error,
      context: { slug: item.slug, reviewIt: url },
    });
    return { emailed: false, reason: error instanceof Error ? error.message : String(error) };
  }
}

/** A question or a note from Claude, as plain text. Throws: Claude has to know that it was not sent. */
export async function mailFromClaude(subject: string, body: string): Promise<void> {
  await send(
    `Claude: ${subject}`,
    body,
    `<div dir="auto" style="white-space:pre-line">${escapeHtml(body)}</div><p style="color:#666;font-size:13px">Yeh email Claude ne apne schedule ke kaam se bheji hai. Is mein kabhi password ya key nahi maangi jaye gi.</p>`
  );
}

/** One email for everything still waiting. Throws, so the cron that sends it alerts. */
export async function mailStillWaiting(items: (ReviewItem & { days: number })[]): Promise<void> {
  const line = (i: (typeof items)[number]) => `${i.title} (${kind(i.type)}, ${i.days} din se)`;
  await send(
    `Yaad dehani: ${items.length} ${items.length === 1 ? "cheez aap ki manzoori ka" : "cheezein aap ki manzoori ka"} intezar kar rahi ${items.length === 1 ? "hai" : "hain"}`,
    ["Yeh abhi tak site par nahi gaye, kyun ke aap ka faisla baqi hai:", "", ...items.flatMap((i) => [`- ${line(i)}`, `  ${reviewUrl(i)}`])].join("\n"),
    `<h2 style="color:#1B4332;font-size:18px">Aap ka faisla baqi hai</h2><p>Yeh abhi tak site par nahi gaye:</p>
<ul style="padding-inline-start:20px">${items.map((i) => `<li dir="auto" style="margin-bottom:10px"><a href="${reviewUrl(i)}">${escapeHtml(line(i))}</a></li>`).join("")}</ul>
${button(`${SITE_URL}/en/admin/content-review`)}`
  );
}
