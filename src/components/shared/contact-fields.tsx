"use client";

import type { ComponentProps } from "react";
import { useTranslations } from "next-intl";
import type { ContactProblems } from "@/lib/enquiries/contact";
import { hasCallingCode, westernDigits, type EnquiryCountry } from "@/lib/enquiries/countries";
import { cn } from "@/lib/utils";

/** Isolated, or an address or number changes places inside an Urdu or Arabic sentence. */
const isolate = (text: string) => `\u2066${text}\u2069`;

const PROBLEM = "mt-1 text-sm font-medium text-red-600";

/** The number, with the chosen country's code shown in front of it. */
export function WhatsAppInput({
  country,
  value,
  onChange,
  className,
  ...input
}: Omit<ComponentProps<"input">, "value" | "onChange"> & {
  country?: EnquiryCountry;
  value: string;
  onChange: (value: string) => void;
}) {
  // Not when the visitor typed a code of their own.
  const callingCode = hasCallingCode(value) ? undefined : country?.callingCode;
  return (
    <span dir="ltr" className="flex min-w-0 flex-1">
      {callingCode && (
        <span className="flex items-center rounded-s-lg border border-e-0 border-border bg-muted px-3 text-base sm:text-sm text-foreground">
          {callingCode}
        </span>
      )}
      <input
        type="tel"
        autoComplete="tel"
        placeholder={country?.example ?? "+92 301 2345678"}
        {...input}
        value={value}
        onChange={(e) => onChange(westernDigits(e.target.value).replace(/[^0-9+\-\s]/g, ""))}
        className={cn(className, "min-w-0", callingCode && "rounded-s-none")}
      />
    </span>
  );
}

/** Under the number: what is wrong with it, or how to write it where that is not obvious. */
export function WhatsAppNote({ id, country, invalid }: { id: string; country?: EnquiryCountry; invalid: boolean }) {
  const t = useTranslations("enrollmentForm");
  if (invalid) {
    const example = [country?.callingCode, country?.example].filter(Boolean).join(" ");
    return (
      <p id={id} role="alert" className={PROBLEM}>
        {t("whatsappInvalid", { example: isolate(example) })}
      </p>
    );
  }
  if (!country || country.callingCode) return null;
  return (
    <p id={id} className="mt-1 text-sm text-muted-foreground">
      {t("whatsappWithCode")}
    </p>
  );
}

/** Under the email: what is wrong with it, and one tap to correct a misspelling. */
export function EmailNote({
  id,
  problem,
  onUse,
}: {
  id: string;
  problem: ContactProblems["email"];
  onUse: (email: string) => void;
}) {
  const t = useTranslations("enrollmentForm");
  if (!problem) return null;
  const { suggestion } = problem;
  return (
    <p id={id} role="alert" className={PROBLEM}>
      {t("emailInvalid")}
      {suggestion && (
        <>
          {" "}
          <button type="button" onClick={() => onUse(suggestion)} className="font-semibold underline">
            {t("emailSuggestion", { email: isolate(suggestion) })}
          </button>
        </>
      )}
    </p>
  );
}
