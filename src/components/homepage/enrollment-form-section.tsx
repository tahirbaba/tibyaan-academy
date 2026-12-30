"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { SectionHeading } from "./primitives";
import { CheckCircle2 } from "lucide-react";
import { EnrollmentForm, EnrollmentSent } from "@/components/shared/enrollment-form";

export function EnrollmentFormSection() {
  const t = useTranslations("enrollmentForm");
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <section className="py-20 bg-background">
        <div className="max-w-xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
          >
            <CheckCircle2 className="w-16 h-16 text-accent mx-auto mb-4" />
            <EnrollmentSent />
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-muted/40 py-20 md:py-28">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading title={t("title")} subtitle={t("subtitle")} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="premium-card mt-10 p-6 hover:!translate-y-0 md:p-8"
        >
          <EnrollmentForm onSent={() => setSubmitted(true)} />
        </motion.div>
      </div>
    </section>
  );
}
