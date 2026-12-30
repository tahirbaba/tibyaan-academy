/**
 * The countries on the enquiry form. The names are saved with each enquiry and
 * the ads landing page sends them, so do not reword one.
 *
 * Safe for the browser: the rules for checking a number are in ./phone.ts and
 * stay on the server, because they are far too heavy for the ads landing page.
 */
export interface EnquiryCountry {
  /** ISO code, for the phone rules. Not there: any country, so any calling code. */
  iso?: "PK" | "GB" | "US" | "AE" | "CA" | "AU" | "SA" | "DE" | "FR" | "ID";
  callingCode?: string;
  /** What a mobile number looks like there, after the calling code. */
  example: string;
}

export const ENQUIRY_COUNTRIES = new Map<string, EnquiryCountry>([
  ["Pakistan", { iso: "PK", callingCode: "+92", example: "301 2345678" }],
  ["UK", { iso: "GB", callingCode: "+44", example: "7400 123456" }],
  ["USA", { iso: "US", callingCode: "+1", example: "201 555 0123" }],
  ["UAE", { iso: "AE", callingCode: "+971", example: "50 123 4567" }],
  ["Canada", { iso: "CA", callingCode: "+1", example: "506 234 5678" }],
  ["Australia", { iso: "AU", callingCode: "+61", example: "412 345 678" }],
  ["Saudi Arabia", { iso: "SA", callingCode: "+966", example: "51 234 5678" }],
  ["Germany", { iso: "DE", callingCode: "+49", example: "1512 3456789" }],
  ["France", { iso: "FR", callingCode: "+33", example: "6 12 34 56 78" }],
  ["Indonesia", { iso: "ID", callingCode: "+62", example: "812 345 678" }],
  ["Other", { example: "+31 6 12345678" }],
]);

/** The API's answer when the number cannot be a phone number as typed. */
export const BAD_WHATSAPP_NUMBER = "whatsapp_number";

/** Arabic and Urdu keyboards type ٠١٢ and ۰۱۲. */
export function westernDigits(text: string): string {
  return text.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) & 0xf));
}

/** True when the number already says which country it belongs to. */
export function hasCallingCode(number: string): boolean {
  return /^\s*(\+|00)/.test(number);
}
