import type { ReactNode } from "react";
import type { Faq } from "@/data/faqs";
import { Accordion } from "@/components/ui/accordion";
import { JsonLd } from "@/components/ui/json-ld";

export function FaqSection({ items, title = "Questions, answered", lead, id = "faq" }: { items: Faq[]; title?: string; lead?: ReactNode; id?: string }) {
  return (
    <section id={id} className="section-y">
      <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 className="h-section max-w-[10ch]">{title}</h2>
          {lead && <p className="lead mt-5 max-w-[36ch] text-slate">{lead}</p>}
        </div>
        <Accordion items={items} />
      </div>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) }} />
    </section>
  );
}
