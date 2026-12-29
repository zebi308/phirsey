"use client";

import clsx from "clsx";
import { Check, Minus } from "lucide-react";
import { useState } from "react";
import { annualOffer, annualPerMonth, annualSaving, comparison, formatPkr, plans, pricingTerms, trialCta, trialHref, type Billing } from "@/data/pricing";
import { ButtonLink } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";

function Cell({ value }: { value: string | boolean }) {
  if (value === true) return <><Check aria-hidden className="size-5 text-burgundy" strokeWidth={3} /><span className="sr-only">Included</span></>;
  if (value === false) return <><Minus aria-hidden className="size-5 text-slate" /><span className="sr-only">Not included</span></>;
  return <>{value}</>;
}

export function PricingPlans({ showComparison = false }: { showComparison?: boolean }) {
  const [billing, setBilling] = useState<Billing>("monthly");
  const annual = billing === "annual";
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <Segmented label="Billing period" value={billing} onChange={setBilling} options={[{ value: "monthly", label: "Monthly" }, { value: "annual", label: "Annual" }]} className="w-full sm:w-auto" />
        <p className="font-display text-lg font-bold text-burgundy">{annualOffer}</p>
      </div>

      <div className="mt-8 grid items-stretch gap-5 lg:grid-cols-[1fr_1.15fr]">
        {plans.map((plan) => {
          const hot = plan.mostPopular;
          return (
            <article key={plan.id} aria-label={`${plan.name} plan`} className={clsx("leaf-xl relative flex flex-col p-7 sm:p-10", hot ? "bg-ink text-white" : "bg-silver-100")}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-3xl font-extrabold tracking-tight">{plan.name}</h3>
                {hot && <span className="leaf-xs bg-burgundy px-4 py-2 text-[0.9375rem] font-bold">Most Popular</span>}
              </div>
              <p className={clsx("mt-2 text-[1.0625rem]", hot ? "text-silver" : "text-slate")}>{plan.summary}</p>
              <p className="mt-8 flex flex-wrap items-baseline gap-x-2" aria-live="polite">
                <span className="font-display text-[clamp(2.9rem,5.4vw,4.25rem)] font-extrabold leading-none tracking-[-0.045em] tabular-nums">{formatPkr(annual ? annualPerMonth(plan) : plan.monthly)}</span>
                <span className={hot ? "text-silver" : "text-slate"}>/ month</span>
              </p>
              <p className={clsx("mt-3 min-h-12 sm:min-h-0", hot ? "text-silver" : "text-slate")}>
                {annual ? <>{formatPkr(plan.annualTotal)} billed annually. <strong className={hot ? "text-white" : "text-ink"}>You save {formatPkr(annualSaving(plan))}.</strong></> : "Billed monthly"}
              </p>
              <ButtonLink href={trialHref(plan.id, billing)} size="lg" variant={hot ? "primary" : "dark"} arrow className="mt-7" aria-label={`${trialCta}: ${plan.name}`}>{trialCta}</ButtonLink>
              <ul className={clsx("mt-8 grid gap-3 border-t pt-7", hot ? "border-white/15" : "border-ink/12")}>
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-3 font-medium"><Check aria-hidden className={clsx("mt-0.5 size-5 shrink-0", hot ? "text-rose" : "text-burgundy")} strokeWidth={3} />{f}</li>
                ))}
              </ul>
              <p className={clsx("mt-auto pt-8 text-[0.9375rem]", hot ? "text-mist" : "text-slate")}>One-time setup: {formatPkr(plan.setup.base)} + {formatPkr(plan.setup.perBranch)} per branch</p>
            </article>
          );
        })}
      </div>

      <ul className="mt-7 flex flex-wrap gap-x-7 gap-y-2 text-[0.9375rem] text-slate">
        {pricingTerms.map((t) => <li key={t} className="flex items-center gap-2"><span aria-hidden className="leaf-dot size-2 bg-burgundy" />{t}</li>)}
      </ul>

      {showComparison && (
        <div className="mt-20">
          <h2 className="h-section">Compare the plans</h2>
          <table className="mt-8 w-full table-fixed text-left text-[0.9375rem] sm:text-base">
            <caption className="sr-only">Starter and Growth feature comparison</caption>
            <thead>
              <tr className="border-b-2 border-ink font-display text-base sm:text-xl">
                <th scope="col" className="w-[38%] py-4 pr-3 font-bold">What’s included</th><th scope="col" className="py-4 font-bold">Starter</th><th scope="col" className="bg-burgundy-50 px-3 py-4 font-bold sm:px-5">Growth</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map((row) => (
                <tr key={row.feature} className="border-b border-ink/12 align-top">
                  <th scope="row" className="py-4 pr-3 font-medium">{row.feature}</th><td className="py-4 pr-3 text-slate"><Cell value={row.starter} /></td><td className="bg-burgundy-50 px-3 py-4 font-medium sm:px-5"><Cell value={row.growth} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
