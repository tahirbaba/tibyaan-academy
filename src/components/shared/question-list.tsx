import { ChevronDown } from "lucide-react";
import type { Question } from "@/lib/data/questions";

/** Questions a visitor can open, with the same words given to search engines. */
export function QuestionList({ questions }: { questions: Question[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
  return (
    <div className="space-y-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {questions.map(({ q, a }) => (
        <details key={q} className="group overflow-hidden rounded-xl border bg-background">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-medium text-foreground transition-colors hover:bg-muted/30">
            <span>{q}</span>
            <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <div className="border-t border-border/50 px-5 pb-5 pt-4 leading-relaxed text-muted-foreground">{a}</div>
        </details>
      ))}
    </div>
  );
}
