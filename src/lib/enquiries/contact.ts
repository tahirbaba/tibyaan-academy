import type { CountryCode } from "libphonenumber-js/max";
import { checkEmail } from "./email";
import { internationalNumber } from "./phone";

/** What the visitor has to correct before we could reach them. */
export interface ContactProblems {
  /** With the address that was probably meant, when we can tell. */
  email?: { suggestion?: string };
  whatsapp?: true;
}

/** Both at once, so nobody corrects one only to be sent back for the other. */
export async function checkContact(typed: {
  email: string;
  /** "" when it was left empty. A form that needs it asks for it by itself. */
  whatsapp: string;
  /** The country the number belongs to, if one was chosen. */
  country?: CountryCode;
}): Promise<{ email: string; whatsapp: string } | { problems: ContactProblems }> {
  const mail = await checkEmail(typed.email);
  const whatsapp = typed.whatsapp && internationalNumber(typed.whatsapp, typed.country);
  if (mail.problem || whatsapp === null) {
    return { problems: { email: mail.problem, whatsapp: whatsapp === null || undefined } };
  }
  return { email: mail.email, whatsapp };
}
