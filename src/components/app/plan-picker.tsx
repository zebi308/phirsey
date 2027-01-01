"use client";

import clsx from "clsx";
import { Check } from "lucide-react";
import { useState } from "react";
import { createInvoice } from "@/app/dashboard/billing/actions";
import { Segmented } from "@/components/ui/segmented";
import { annualOffer, formatPkr, plans, type Billing, type PlanId } from "@/data/pricing";
import { ActionForm } from "./feedback";

export function PlanPicker({ current, billing: start, branches, setupPaid }: { current: PlanId; billing: Billing; branches: number; setupPaid: boolean }) {
  const [plan, setPlan] = useState<PlanId>(current);
  const [billing, setBilling] = useState<Billing>(start);
  const chosen = plans.find((p) => p.id === plan)!;
  const price = billing === "annual" ? chosen.annualTotal : chosen.monthly;
  const setup = setupPaid ? 0 : chosen.setup.base + chosen.setup.perBranch * Math.max(1, branches);
  return (
    <ActionForm action={createInvoice} submit="Create invoice">
      <input type="hidden" name="plan" value={plan} /><input type="hidden" name="billing" value={billing} />
      <div className="flex flex-wrap items-center gap-4"><Segmented label="Billing period" value={billing} onChange={setBilling} options={[{ value: "monthly", label: "Monthly" }, { value: "annual", label: "Annual" }]} /><p className="text-sm font-bold text-burgundy">{annualOffer}</p></div>
      <div role="radiogroup" aria-label="Plan" className="grid gap-4 md:grid-cols-2">{plans.map((p) => <button key={p.id} type="button" role="radio" aria-checked={plan === p.id} onClick={() => setPlan(p.id)} className={clsx("leaf-md p-5 text-left transition-shadow", plan === p.id ? "bg-burgundy-50 ring-2 ring-burgundy" : "ring-1 ring-silver-200 hover:ring-ink")}><span className="flex items-baseline justify-between gap-3"><span className="font-display text-xl font-extrabold">{p.name}</span><span className="font-bold">{formatPkr(billing === "annual" ? p.annualTotal : p.monthly)}<span className="font-normal text-slate">/{billing === "annual" ? "year" : "month"}</span></span></span><span className="mt-3 grid gap-1.5">{p.features.map((f) => <span key={f} className="flex gap-2 text-[0.9375rem]"><Check aria-hidden className="mt-0.5 size-4.5 shrink-0 text-burgundy" strokeWidth={3} />{f}</span>)}</span></button>)}</div>
      <p>{chosen.name}: {formatPkr(price)}{setup > 0 && ` + ${formatPkr(setup)} one-time setup`} = <strong>{formatPkr(price + setup)}</strong>, before sales tax.</p>
    </ActionForm>
  );
}
