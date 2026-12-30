"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { intlLocale, useIsClient } from "@/components/cohorts/local-time";
import { DAYS_OFFERED, NOTICE_MS } from "@/lib/enquiries/trial-time";
import { cn } from "@/lib/utils";

const FIRST_HOUR = 5;
const LAST_HOUR = 23;

const CHOICE =
  "flex cursor-pointer flex-col items-center justify-center rounded-lg border border-border bg-background px-1 py-2 text-center text-sm text-foreground transition-colors hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-2 has-focus-visible:ring-primary/40";

/** Every half hour of the coming days, in the visitor's own time. */
function daysOffered(now: number): Date[][] {
  const days: Date[][] = [];
  for (let ahead = 1; days.length < DAYS_OFFERED; ahead++) {
    const slots: Date[] = [];
    for (let half = FIRST_HOUR * 2; half < LAST_HOUR * 2; half++) {
      const slot = new Date(now);
      slot.setDate(slot.getDate() + ahead);
      slot.setHours(Math.floor(half / 2), (half % 2) * 30, 0, 0);
      if (slot.getTime() >= now + NOTICE_MS) slots.push(slot);
    }
    if (slots.length > 0) days.push(slots);
  }
  return days;
}

/**
 * When the family wants the free trial. "As soon as possible" is chosen already,
 * so somebody in a hurry has nothing to do here.
 */
export function TrialTimePicker({
  value,
  onChange,
  invalid,
  selectClassName,
}: {
  /** An ISO time, or "" for as soon as possible. */
  value: string;
  onChange: (value: string) => void;
  invalid: boolean;
  selectClassName: string;
}) {
  const t = useTranslations("enrollmentForm");
  const locale = intlLocale(useLocale());
  const inBrowser = useIsClient();
  const [now] = useState(Date.now);
  const [day, setDay] = useState<number | null>(null);

  // The server does not know the visitor's time zone, so it leaves room for them.
  const days = inBrowser ? daysOffered(now) : null;
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const date = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
  const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });

  const choose = (next: number | null) => {
    setDay(next);
    onChange("");
  };

  return (
    <fieldset>
      <legend className="mb-1 block text-sm font-medium text-foreground">{t("trialTime")}</legend>
      <div className="grid grid-cols-4 gap-2">
        <label className={cn(CHOICE, "col-span-4 font-medium")}>
          <input type="radio" name="trialDay" className="sr-only" checked={day === null} onChange={() => choose(null)} />
          {t("trialSoonest")}
        </label>
        {Array.from({ length: DAYS_OFFERED }, (_, i) => (
          <label key={i} className={cn(CHOICE, "min-h-14")}>
            <input
              type="radio"
              name="trialDay"
              className="sr-only"
              disabled={!days}
              checked={day === i}
              onChange={() => choose(i)}
            />
            {days && (
              <>
                <span className="font-semibold">{weekday.format(days[i][0])}</span>
                <span className="text-xs">{date.format(days[i][0])}</span>
              </>
            )}
          </label>
        ))}
      </div>
      {days && day !== null && (
        <div className="mt-2">
          <select
            required
            aria-label={t("trialChooseTime")}
            aria-invalid={invalid}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={selectClassName}
          >
            <option value="">{t("trialChooseTime")}</option>
            {days[day].map((slot) => (
              <option key={slot.toISOString()} value={slot.toISOString()}>
                {/* Isolated, or "10:30 AM" turns into "AM 10:30" on an Urdu page. */}
                {`\u2068${time.format(slot)}\u2069`}
              </option>
            ))}
          </select>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("trialYourTime", {
              zone: Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, " "),
            })}
          </p>
        </div>
      )}
      {invalid && (
        <p role="alert" className="mt-1 text-sm font-medium text-red-600">
          {t("trialTimeInvalid")}
        </p>
      )}
    </fieldset>
  );
}
