"use client";

import { motion } from "framer-motion";
import { FreeTrialForm } from "@/components/shared/free-trial-form";
import { SectionHeading } from "./primitives";

/** The same form as /free-trial, for whoever read the home page to the end. */
export function FreeTrialSection({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <section className="bg-muted/40 py-20 md:py-28">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading title={title} subtitle={subtitle} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="premium-card mt-10 p-6 hover:!translate-y-0 md:p-8"
        >
          <FreeTrialForm />
        </motion.div>
      </div>
    </section>
  );
}
