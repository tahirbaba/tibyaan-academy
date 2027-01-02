import { Resolver } from "node:dns/promises";
import { z } from "zod";

const COMMON = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com"];

/**
 * Misspellings that somebody else owns and that do accept mail, so the check
 * below would let them through. Only names nobody has a mailbox at.
 */
const NOT_MEANT = new Set([
  "gmial.com", "gmai.com", "gamil.com", "gmal.com", "gmil.com", "gnail.com", "gmaill.com", "gmaul.com", "gmsil.com",
  "gmali.com", "gimail.com", "ggmail.com", "gmail.co", "yahoo.co", "hotmail.co", "outlook.co", "icloud.co", "gmail.cm", "gmail.om", "gmail.org", "gmail.net",
  "yaho.com", "yahooo.com", "yhoo.com", "yaoo.com", "yahho.com", "yahoo.cm",
  "hotmial.com", "hotmal.com", "hotmai.com", "hotmil.com", "hotmaill.com", "hotmail.cm",
  "outlok.com", "outloo.com", "outlook.cm", "iclod.com", "icoud.com", "iclould.com",
]);

/** How many single letters have to change to get from one to the other. */
function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

/** ENOTFOUND: there is no such name. ENODATA: it exists, without this kind of record. */
const saysNo = (error: unknown) =>
  ["ENOTFOUND", "ENODATA"].includes((error as NodeJS.ErrnoException).code ?? "");

/** Whether mail to this domain can be delivered at all, by the internet's own address book. */
async function takesMail(domain: string): Promise<boolean> {
  const dns = new Resolver({ timeout: 2000, tries: 1 });
  try {
    const servers = await dns.resolveMx(domain);
    // A single empty name is how a domain says that it takes no mail.
    return servers.some((s) => s.exchange !== "" && s.exchange !== ".");
  } catch (error) {
    if (saysNo(error)) {
      // Without a mail server of its own, mail goes to the domain's address.
      try {
        return (await dns.resolve4(domain)).length > 0;
      } catch (inner) {
        if (saysNo(inner)) return false;
        error = inner;
      }
    }
    // Our lookup failed, which says nothing about the address. Never turn a
    // family away for that, but leave a trace: failing every time would mean
    // that nothing is checked any more.
    console.error(`[email check] could not look up ${domain}, so the address was accepted`, error);
    return true;
  }
}

export type EmailCheck = { email: string; problem?: undefined } | { problem: { suggestion?: string } };

/**
 * The address as it should be saved, or what is wrong with it.
 *
 * It cannot say whether the mailbox itself exists: only a mail that arrives
 * proves that. It catches what families really type: "gmial.com", "gmail.con",
 * no domain, a domain that does not exist.
 */
export async function checkEmail(typed: string): Promise<EmailCheck> {
  // Pasted text brings invisible marks along, most of all next to Urdu and Arabic.
  const email = typed.replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, "").trim();
  if (!z.email().safeParse(email).success) return { problem: {} };

  const at = email.lastIndexOf("@");
  const domain = email.slice(at + 1).toLowerCase();
  if (!NOT_MEANT.has(domain) && (COMMON.includes(domain) || (await takesMail(domain)))) {
    return { email: `${email.slice(0, at)}@${domain}` };
  }
  const meant = COMMON.map((d) => ({ d, n: distance(domain, d) })).sort((a, b) => a.n - b.n)[0];
  return { problem: meant.n <= 2 ? { suggestion: `${email.slice(0, at)}@${meant.d}` } : {} };
}
