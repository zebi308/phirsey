import { redirect } from "next/navigation";
import { ActionForm, ConfirmButton, TextField } from "@/components/app/feedback";
import { Badge, Empty, PageHead, Panel, Stat, Stats, Table } from "@/components/app/parts";
import { PlanPicker } from "@/components/app/plan-picker";
import { formatPkr, getPlan, type Billing as Period, type PlanId } from "@/data/pricing";
import { formatDate } from "@/lib/format";
import { requireMember } from "@/lib/server/auth";
import { serverDb, userDb } from "@/lib/server/db";
import { cancelInvoice, submitPayment } from "./actions";

export const metadata = { title: "Billing" };
const states = { pending: "Waiting for approval", trial: "Free trial", paid: "Active", grace: "Renewal due", expired: "Paused", suspended: "Suspended", closed: "Closed" };
const invoiceStates: Record<string, string> = { open: "To pay", submitted: "Checking payment", paid: "Paid", void: "Cancelled" };

export default async function Billing() {
  const m = await requireMember();
  if (!m.isOwner) redirect("/dashboard");
  const db = await userDb();
  const b = m.business.id;
  const [{ data: sub }, { data: invoices }, { count }, { data: settings }] = await Promise.all([db.from("subscriptions").select("*").eq("business_id", b).single(), db.from("invoices").select("*").eq("business_id", b).order("created_at", { ascending: false }).limit(50), db.from("branches").select("id", { count: "exact", head: true }).eq("business_id", b).eq("active", true), serverDb().from("platform_settings").select("payment_instructions, support_phone, support_email").single()]);
  const open = invoices?.find((i) => i.status === "open" || i.status === "submitted");
  const until = m.access === "trial" ? sub?.trial_ends_at : sub?.period_ends_at;
  const contact = [settings?.support_phone, settings?.support_email].filter(Boolean).join(" or ");
  return (
    <>
      <PageHead title="Billing" text="Your plan, payments and invoices." />
      <div className="grid grid-cols-1 gap-5">
        <Stats><Stat label="Status" value={states[m.access]} /><Stat label="Plan" value={getPlan(sub?.plan ?? "")?.name ?? "–"} note={m.access === "paid" ? (sub?.billing === "annual" ? "Billed yearly" : "Billed monthly") : undefined} /><Stat label={m.access === "trial" ? "Trial ends" : "Paid until"} value={formatDate(until ?? null)} /><Stat label="Open branches" value={count ?? 0} /></Stats>
        {open ? (
          <Panel title={`Invoice ${open.number}`} text={open.status === "submitted" ? "We’re checking your payment. Your plan starts as soon as it’s confirmed." : "Pay this, then enter the transaction number below."}>
            <dl className="divide-y divide-silver-200 border-y border-silver-200">{[[`${getPlan(open.plan)?.name}, ${open.billing === "annual" ? "1 year" : "1 month"}`, open.plan_amount], ...(open.setup_amount ? [[`One-time setup, ${open.branches} ${open.branches === 1 ? "branch" : "branches"}`, open.setup_amount]] : []), ["Total before sales tax", open.plan_amount + open.setup_amount]].map(([label, value]) => <div key={label} className="flex justify-between gap-4 py-3 last:font-bold"><dt>{label}</dt><dd>{formatPkr(Number(value))}</dd></div>)}</dl>
            <div className="leaf-sm mt-5 bg-silver-50 p-5"><p className="font-bold">How to pay</p><p className="mt-1 whitespace-pre-line text-slate">{settings?.payment_instructions || `Contact PhirSay for payment details${contact ? `: ${contact}` : ""}.`}</p></div>
            <ActionForm action={submitPayment.bind(null, open.id)} submit={open.status === "submitted" ? "Update number" : "I’ve paid"} className="mt-5 max-w-md" footer={open.status === "open" && <ConfirmButton size="md" label="Cancel invoice" title="Cancel this invoice?" text="You can create a new one at any time." confirm="Cancel invoice" action={cancelInvoice.bind(null, open.id)} />}><TextField name="reference" label="Transaction number" defaultValue={open.reference ?? ""} hint="From your bank, JazzCash or Easypaisa receipt." maxLength={100} /></ActionForm>
          </Panel>
        ) : <Panel title={m.access === "paid" ? "Renew or change plan" : "Choose your plan"} text={m.access === "paid" ? "Renewing adds time after your current period, so you don’t lose any days. A new plan starts when we confirm your payment." : "Any trial days left are added on top, so paying early costs you nothing."}><PlanPicker current={(sub?.plan ?? "growth") as PlanId} billing={(sub?.billing ?? "monthly") as Period} branches={count ?? 1} setupPaid={sub?.setup_paid ?? false} /></Panel>}
        <Panel title="Invoices">{invoices?.length ? <Table label="Invoices" head={["Invoice", "Plan", "Amount", "Status"]}>{invoices.map((i) => <tr key={i.id}><td><span className="font-bold">{i.number}</span><span className="block text-sm text-slate">{formatDate(i.created_at)}</span></td><td>{getPlan(i.plan)?.name}, {i.billing}</td><td className="tabular-nums">{formatPkr(i.plan_amount + i.setup_amount)}</td><td><Badge tone={i.status === "paid" ? "dark" : i.status === "void" ? "plain" : "soft"}>{invoiceStates[i.status]}</Badge></td></tr>)}</Table> : <Empty title="No invoices yet" text="Your invoices are kept here once you choose a plan." />}</Panel>
      </div>
    </>
  );
}
