import { parsePhoneNumberFromString, type CountryCode, type PhoneNumber } from "libphonenumber-js/max";
import { hasCallingCode, westernDigits } from "./countries";

/** WhatsApp is on mobiles. In the USA and Canada nobody can tell the two apart. */
function isMobile(number: PhoneNumber | undefined): boolean {
  if (!number?.isValid()) return false;
  const type = number.getType();
  return type === "MOBILE" || type === "FIXED_LINE_OR_MOBILE";
}

/**
 * The number with its calling code, or null when nobody could be reached on it.
 *
 * wa.me and WhatsApp itself only understand the full international number. The
 * form used to save whatever was typed, so "0304 1234567" gave a link to nowhere
 * and "+304 1234567" one to Greece, and the family waited for an answer that
 * could not reach them.
 *
 * A reading only counts when it gives a mobile: "0304 1234567" from a Pakistani
 * family in Germany is also a landline in Berlin. A number typed with its code
 * is taken on its length alone if need be, because the rules can be older than
 * a newly opened range, and that must not turn a family away.
 */
export function internationalNumber(typed: string, country?: CountryCode): string | null {
  const text = westernDigits(typed);
  const withCode = hasCallingCode(text);
  const typedDigits = text.replace(/\D/g, "");
  const digits = withCode ? typedDigits.replace(/^00/, "") : typedDigits;

  const worldwide = parsePhoneNumberFromString(`+${digits}`);
  // Also tried after a "+": people put one in front of the local number.
  const local = country ? parsePhoneNumberFromString(digits, country) : undefined;

  // Without a country ("Other") the code must be typed.
  const readings = withCode ? [worldwide, local] : country ? [local, worldwide] : [];
  const number =
    readings.find(isMobile) ?? (withCode && worldwide?.isPossible() ? worldwide : undefined);
  return number ? number.formatInternational() : null;
}
