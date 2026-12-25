"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/**
 * A strength bar under a new-password field (signup, reset).
 * Advice only: the real rule (8+ characters) is enforced by the form and by
 * Supabase. Nothing is sent anywhere — the password is scored in the browser.
 */
const COMMON = ["password", "123456", "12345678", "qwerty", "111111", "abc123", "tibyaan", "iloveyou", "pakistan", "allah"];

export function passwordScore(pw: string): 0 | 1 | 2 | 3 | 4 {
  if (!pw) return 0;
  if (pw.length < 8) return 1;
  const lower = pw.toLowerCase();
  if (COMMON.some((c) => lower.includes(c)) || /^(.)\1+$/.test(pw)) return 1;
  let points = 0;
  if (pw.length >= 12) points++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) points++;
  if (/\d/.test(pw)) points++;
  if (/[^A-Za-z0-9]/.test(pw)) points++;
  if (pw.length >= 16) points++;
  if (points <= 1) return 1;
  if (points === 2) return 2;
  if (points === 3) return 3;
  return 4;
}

const LEVELS = [
  { key: "weak", bar: "bg-red-500", text: "text-red-600 dark:text-red-400" },
  { key: "fair", bar: "bg-orange-500", text: "text-orange-600 dark:text-orange-400" },
  { key: "good", bar: "bg-lime-600", text: "text-lime-700 dark:text-lime-400" },
  { key: "strong", bar: "bg-emerald-600", text: "text-emerald-700 dark:text-emerald-400" },
] as const;

export function PasswordStrength({ value }: { value: string }) {
  const t = useTranslations("passwordStrength");
  const score = passwordScore(value);
  if (score === 0) return null;
  const level = LEVELS[score - 1];
  return (
    <div className="space-y-1" aria-live="polite">
      <div className="flex gap-1" aria-hidden>
        {LEVELS.map((l, i) => (
          <span
            key={l.key}
            className={cn(
              "h-1.5 flex-1 rounded-full bg-muted transition-colors duration-300",
              i < score && level.bar
            )}
          />
        ))}
      </div>
      <p className="flex flex-wrap justify-between gap-x-2 text-xs">
        <span className={cn("font-medium", level.text)}>
          {t("label")}: {t(level.key)}
        </span>
        {score < 4 && <span className="text-muted-foreground">{t("hint")}</span>}
      </p>
    </div>
  );
}
