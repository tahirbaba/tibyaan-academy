import type { EnquiryCountry } from "@/lib/enquiries/countries";

interface SignupCountry extends EnquiryCountry {
  name: string;
}

/** The countries offered in front of the WhatsApp number, most students first. */
export const SIGNUP_COUNTRIES: SignupCountry[] = [
  { iso: "PK", name: "Pakistan", callingCode: "+92", example: "301 2345678" },
  { iso: "SA", name: "Saudi Arabia", callingCode: "+966", example: "51 234 5678" },
  { iso: "AE", name: "UAE", callingCode: "+971", example: "50 123 4567" },
  { iso: "US", name: "USA", callingCode: "+1", example: "201 555 0123" },
  { iso: "CA", name: "Canada", callingCode: "+1", example: "506 234 5678" },
  { iso: "GB", name: "UK", callingCode: "+44", example: "7400 123456" },
  { iso: "IN", name: "India", callingCode: "+91", example: "81234 56789" },
  { iso: "BD", name: "Bangladesh", callingCode: "+880", example: "1812 345678" },
  { iso: "AF", name: "Afghanistan", callingCode: "+93", example: "70 123 4567" },
  { iso: "ID", name: "Indonesia", callingCode: "+62", example: "812 345 678" },
  { iso: "MY", name: "Malaysia", callingCode: "+60", example: "12 345 6789" },
  { iso: "EG", name: "Egypt", callingCode: "+20", example: "10 01234567" },
  { iso: "MA", name: "Morocco", callingCode: "+212", example: "6 50 12 34 56" },
  { iso: "DZ", name: "Algeria", callingCode: "+213", example: "551 23 45 67" },
  { iso: "TN", name: "Tunisia", callingCode: "+216", example: "20 123 456" },
  { iso: "TR", name: "Turkey", callingCode: "+90", example: "501 234 56 78" },
  { iso: "IR", name: "Iran", callingCode: "+98", example: "912 345 6789" },
  { iso: "IQ", name: "Iraq", callingCode: "+964", example: "791 234 5678" },
  { iso: "JO", name: "Jordan", callingCode: "+962", example: "7 9012 3456" },
  { iso: "LB", name: "Lebanon", callingCode: "+961", example: "71 123 456" },
  { iso: "KW", name: "Kuwait", callingCode: "+965", example: "500 12345" },
  { iso: "QA", name: "Qatar", callingCode: "+974", example: "3312 3456" },
  { iso: "BH", name: "Bahrain", callingCode: "+973", example: "3600 1234" },
  { iso: "OM", name: "Oman", callingCode: "+968", example: "9212 3456" },
  { iso: "SD", name: "Sudan", callingCode: "+249", example: "91 123 1234" },
  { iso: "ET", name: "Ethiopia", callingCode: "+251", example: "91 123 4567" },
  { iso: "NG", name: "Nigeria", callingCode: "+234", example: "802 123 4567" },
  { iso: "KE", name: "Kenya", callingCode: "+254", example: "712 123456" },
  { iso: "ZA", name: "South Africa", callingCode: "+27", example: "71 123 4567" },
  { iso: "FR", name: "France", callingCode: "+33", example: "6 12 34 56 78" },
  { iso: "DE", name: "Germany", callingCode: "+49", example: "1512 3456789" },
  { iso: "AU", name: "Australia", callingCode: "+61", example: "412 345 678" },
  { iso: "NZ", name: "New Zealand", callingCode: "+64", example: "21 123 4567" },
  { iso: "JP", name: "Japan", callingCode: "+81", example: "90 1234 5678" },
  { iso: "KR", name: "South Korea", callingCode: "+82", example: "10 2000 0000" },
  { iso: "CN", name: "China", callingCode: "+86", example: "131 2345 6789" },
  { name: "Other", example: "+31 6 12345678" },
];

/** 🇵🇰 from "PK". */
export function flag(iso?: string): string {
  if (!iso) return "🌍";
  return String.fromCodePoint(...[...iso].map((letter) => 0x1f1a5 + letter.charCodeAt(0)));
}
