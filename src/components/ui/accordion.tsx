"use client";

import clsx from "clsx";
import { Plus } from "lucide-react";
import { useId, useState } from "react";
import type { Faq } from "@/data/faqs";

export function Accordion({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();
  return (
    <div className="border-t border-ink/15">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.question} className="border-b border-ink/15">
            <h3>
              <button
                type="button"
                id={`${id}-q${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-a${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="group flex w-full items-center justify-between gap-6 py-5 text-left font-display text-lg font-bold tracking-tight sm:text-xl"
              >
                <span className="transition-colors group-hover:text-burgundy">{item.question}</span>
                <span className={clsx("leaf-dot grid size-9 shrink-0 place-items-center transition-colors duration-300", isOpen ? "bg-burgundy text-white" : "bg-silver-100 text-ink group-hover:bg-burgundy-100")}>
                  <Plus aria-hidden className={clsx("size-4.5 transition-transform duration-300 ease-out-soft", isOpen && "rotate-45")} />
                </span>
              </button>
            </h3>
            <div
              id={`${id}-a${i}`}
              role="region"
              aria-labelledby={`${id}-q${i}`}
              className={clsx("grid transition-[grid-template-rows,visibility] duration-300 ease-out-soft", isOpen ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]")}
            >
              <div className="overflow-hidden">
                <p className="max-w-[62ch] pb-6 pr-12 text-[1.0625rem] leading-relaxed text-slate">{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
