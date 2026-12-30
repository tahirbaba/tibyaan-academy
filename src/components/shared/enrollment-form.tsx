"use client";

import { useRef, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { trackEnrollmentSubmit } from "@/lib/analytics";
import { currentAttribution } from "@/lib/attribution-client";
import type { ContactProblems } from "@/lib/enquiries/contact";
import { ENQUIRY_COUNTRIES } from "@/lib/enquiries/countries";
import { EmailNote, WhatsAppInput, WhatsAppNote } from "./contact-fields";

const COURSES = ["Nazra Quran", "Hifz Quran", "Arabic Language", "Aalim Course"];

// 16px on phones: iOS zooms the page into any smaller input.
const INPUT =
  "w-full rounded-lg border border-border bg-background px-4 py-2.5 text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30";

function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-foreground mb-1">
        {label} {required && <span className="text-accent">*</span>}
      </span>
      {children}
    </label>
  );
}

/** The enquiry form, on the home page and on the ads landing page. */
export function EnrollmentForm({
  onSent,
  country = "",
  course = "",
  short = false,
}: {
  onSent: () => void;
  /** Chosen beforehand when the ad already said it. */
  country?: string;
  course?: string;
  /** Leaves out the plan (it is a trial with a teacher) and the message. */
  short?: boolean;
}) {
  const t = useTranslations("enrollmentForm");
  const locale = useLocale();
  const [loading, setLoading] = useState(false);
  const [notSent, setNotSent] = useState(false);
  const [problems, setProblems] = useState<ContactProblems>({});
  const emailRef = useRef<HTMLInputElement>(null);
  const whatsappRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    whatsapp: "",
    country,
    course,
    plan: short ? "plan1" : "",
    message: "",
  });
  const set = (field: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [field]: e.target.value });

  const chosenCountry = ENQUIRY_COUNTRIES.get(form.country);
  const setEmail = (email: string) => {
    setForm({ ...form, email });
    setProblems({ ...problems, email: undefined });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setNotSent(false);
    try {
      const res = await fetch("/api/enrollment-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, locale, attribution: currentAttribution() }),
      });
      if (res.status === 400) {
        const { problems } = (await res.json()) as { problems?: ContactProblems };
        if (problems) {
          setProblems(problems);
          (problems.email ? emailRef : whatsappRef).current?.focus();
          return;
        }
      }
      if (!res.ok) throw new Error(`enrollment request ${res.status}`);
      trackEnrollmentSubmit(form.country, form.course);
      onSent();
    } catch {
      // This used to show the success screen even when the request failed, so
      // a family who filled in the form believed they had enquired and the
      // academy never received it. A failed enquiry now says so, and the form
      // keeps what was typed so it can be sent again.
      setNotSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label={t("name")} required>
        <input
          type="text"
          required
          autoComplete="name"
          value={form.name}
          onChange={set("name")}
          className={INPUT}
          placeholder={t("namePlaceholder")}
        />
      </Field>

      <div>
        <Field label="Email" required>
          <input
            ref={emailRef}
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!problems.email}
            aria-describedby="email-note"
            className={INPUT}
            placeholder="you@example.com"
          />
        </Field>
        <EmailNote id="email-note" problem={problems.email} onUse={setEmail} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t("country")} required>
          <select required value={form.country} onChange={set("country")} className={INPUT}>
            <option value="">{t("selectCountry")}</option>
            {[...ENQUIRY_COUNTRIES.keys()].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label={t("course")} required>
          <select required value={form.course} onChange={set("course")} className={INPUT}>
            <option value="">{t("selectCourse")}</option>
            {COURSES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Field>
      </div>

      {/* After the country, which decides the code shown in front of it. */}
      <div>
        <Field label={t("whatsapp")} required>
          <WhatsAppInput
            ref={whatsappRef}
            required
            country={chosenCountry}
            value={form.whatsapp}
            onChange={(whatsapp) => {
              setForm({ ...form, whatsapp });
              setProblems({ ...problems, whatsapp: undefined });
            }}
            aria-invalid={!!problems.whatsapp}
            aria-describedby="whatsapp-note"
            className={INPUT}
          />
        </Field>
        <WhatsAppNote id="whatsapp-note" country={chosenCountry} invalid={!!problems.whatsapp} />
      </div>

      {!short && (
        <>
          <Field label={t("plan")} required>
            <select required value={form.plan} onChange={set("plan")} className={INPUT}>
              <option value="">{t("selectPlan")}</option>
              <option value="plan1">{t("plan1")}</option>
              <option value="plan2">{t("plan2")}</option>
            </select>
          </Field>
          <Field label={t("message")}>
            <textarea
              rows={3}
              value={form.message}
              onChange={set("message")}
              className={`${INPUT} resize-none`}
              placeholder={t("messagePlaceholder")}
            />
          </Field>
        </>
      )}

      <Button
        type="submit"
        disabled={loading}
        size="lg"
        className="w-full h-12 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold rounded-full"
      >
        {loading ? "..." : t("submit")}
      </Button>
      {notSent && (
        <p role="alert" className="text-center text-sm font-medium text-red-600">
          {t("submitFailed")}
        </p>
      )}
    </form>
  );
}

export function EnrollmentSent() {
  const t = useTranslations("enrollmentForm");
  return (
    <>
      <h2 className="text-2xl font-bold text-primary">{t("successTitle")}</h2>
      <p className="mt-2 text-muted-foreground">{t("successDesc")}</p>
    </>
  );
}
