"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { EnrollmentForm, EnrollmentSent } from "@/components/shared/enrollment-form";

export function FreeTrialForm({
  title,
  subtitle,
  course,
  country,
}: {
  title: string;
  subtitle: string;
  course: string;
  country: string;
}) {
  const [sent, setSent] = useState(false);
  if (sent) {
    return (
      <div role="status" className="py-10 text-center">
        <CheckCircle2 className="w-16 h-16 text-accent mx-auto mb-4" />
        <EnrollmentSent />
      </div>
    );
  }
  return (
    <>
      <h2 className="text-2xl font-bold text-primary">{title}</h2>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">{subtitle}</p>
      <EnrollmentForm short course={course} country={country} onSent={() => setSent(true)} />
    </>
  );
}
