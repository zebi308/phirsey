"use client";

import clsx from "clsx";
import { motion } from "motion/react";
import { Check, Minus, X } from "lucide-react";
import { useState } from "react";
import { DemoNote } from "@/components/ui/demo-note";

const checks = [
  { title: "A real card", text: "The code on the customer’s card belongs to a live PhirSay card." },
  { title: "At your till", text: "Only a device you’ve connected, or your own login, can scan cards." },
  { title: "First stamp today", text: "No stamp has been earned at this business on this calendar day." },
  { title: "Signed-in staff", text: "A team member with their own PIN adds the stamp after a purchase." },
  { title: "Recorded once", text: "The server makes the final decision and saves who did it and when." },
];

type Outcome = "pass" | "fail" | "skip";
const scenarios: { id: string; label: string; outcome: Outcome[]; result: string; detail: string }[] = [
  { id: "genuine", label: "A customer buys a coffee", outcome: ["pass", "pass", "pass", "pass", "pass"], result: "Stamp added", detail: "Every check passed, so the stamp appears on the customer’s card." },
  { id: "second-cafe", label: "Same day, a different café", outcome: ["pass", "pass", "pass", "pass", "pass"], result: "Stamp added", detail: "The daily limit applies to each business separately." },
  { id: "same-day", label: "Second visit, same café, same day", outcome: ["pass", "pass", "fail", "skip", "skip"], result: "No stamp today", detail: "One stamp per business per calendar day. The next one can be earned from tomorrow." },
  { id: "screenshot", label: "Someone scans from home", outcome: ["pass", "fail", "skip", "skip", "skip"], result: "No stamp", detail: "A card scanned on a phone that isn’t your till just opens the card. Nothing is added." },
  { id: "no-purchase", label: "In the café, but nothing bought", outcome: ["pass", "pass", "pass", "fail", "skip"], result: "No stamp", detail: "Customers can’t add stamps themselves. Staff scan a card after a purchase." },
];

export function EligibilityCheck() {
  const [id, setId] = useState(scenarios[0]!.id);
  const scenario = scenarios.find((s) => s.id === id)!;
  const passed = scenario.outcome.every((o) => o === "pass");

  return (
    <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
      <div>
        <p id="scenario-label" className="mb-3 font-bold">Pick a situation</p>
        <div role="group" aria-labelledby="scenario-label" className="grid gap-2">
          {scenarios.map((s) => (
            <button key={s.id} type="button" aria-pressed={s.id === id} onClick={() => setId(s.id)}
              className={clsx("leaf-sm min-h-14 px-5 py-3 text-left text-[1.0625rem] font-bold transition-colors", s.id === id ? "bg-ink text-white" : "bg-white ring-1 ring-inset ring-ink/12 hover:ring-ink")}>
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <div className="leaf-lg bg-white p-6 shadow-card sm:p-9">
        <ol key={id}>
          {checks.map((check, i) => {
            const outcome = scenario.outcome[i]!;
            const Icon = outcome === "pass" ? Check : outcome === "fail" ? X : Minus;
            return (
              <motion.li key={check.title} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.13, duration: 0.3 }} className="relative flex gap-4 pb-6 last:pb-0">
                {i < checks.length - 1 && <span aria-hidden className="absolute bottom-0 left-[17px] top-9 w-0.5 bg-silver-200" />}
                <span className={clsx("leaf-dot relative grid size-9 shrink-0 place-items-center", outcome === "pass" ? "bg-ink text-white" : outcome === "fail" ? "bg-burgundy text-white" : "bg-silver-200 text-slate")}>
                  <Icon aria-hidden className="size-4.5" strokeWidth={3} />
                </span>
                <span className={clsx(outcome === "skip" && "opacity-60")}>
                  <span className="block font-display text-lg font-bold leading-snug">{check.title}<span className="sr-only">: {outcome === "pass" ? "passed" : outcome === "fail" ? "failed" : "not reached"}</span></span>
                  <span className="block text-[0.9375rem] leading-relaxed text-slate">{check.text}</span>
                </span>
              </motion.li>
            );
          })}
        </ol>
        <motion.div key={`${id}-result`} aria-live="polite" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.35 }} className={clsx("leaf-sm mt-7 p-5", passed ? "bg-ink text-white" : "bg-burgundy text-white")}>
          <p className="font-display text-2xl font-extrabold tracking-tight">{scenario.result}</p>
          <p className="mt-1 leading-relaxed text-white/85">{scenario.detail}</p>
        </motion.div>
        <DemoNote className="mt-4">An illustration of the checks PhirSay makes. No system can prevent every misuse, so every stamp is also listed in the owner’s activity history.</DemoNote>
      </div>
    </div>
  );
}
