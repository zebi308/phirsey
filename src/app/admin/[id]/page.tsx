import { notFound } from "next/navigation";
import { ActionForm, ConfirmButton, RunButton, TextField } from "@/components/app/feedback";
import { Badge, PageHead, Panel, Stat, Stats } from "@/components/app/parts";
import { categories } from "@/data/businesses";
import { formatPkr, getPlan } from "@/data/pricing";
import { ago, formatDate, formatDateTime, showPhone } from "@/lib/format";
import { requireAdmin } from "@/lib/server/auth";
import { serverDb } from "@/lib/server/db";
import { approve, extendTrial, setStatus } from "../actions";

export const metadata = { title: "Business" };
export default async function AdminBusiness({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = serverDb();
  const { data: b } = await db.from("businesses").select("*, subscriptions(*), business_members(*), branches(id, name, address, active), cards(id, name, status), invoices(id, number, status, plan_amount, setup_amount, created_at), memberships(count)").eq("id", id).maybeSingle();
  if (!b) notFound();
  const [{ data: last }, { data: log }, { data: access }] = await Promise.all([db.from("transactions").select("created_at").eq("business_id", id).order("created_at", { ascending: false }).limit(1).maybeSingle(), db.from("audit_log").select("*").eq("business_id", id).order("id", { ascending: false }).limit(15), db.rpc("business_access", { p_business: id })]);
  const s = b.subscriptions;
  const list = "divide-y divide-silver-200 border-y border-silver-200 [&>li]:py-3";
  return (
    <>
      <PageHead back={{ href: "/admin", label: "Businesses" }} title={b.name} text={`${categories.find((c) => c.id === b.category)?.label}${b.area ? `, ${b.area}` : ""}. Registered ${formatDate(b.created_at)}.`}
        action={<>{b.status === "pending" && <RunButton variant="primary" action={approve.bind(null, id)}>Approve</RunButton>}{b.status === "active" && <ConfirmButton label="Suspend" title={`Suspend ${b.name}?`} text="Their till, sign-ups and messages stop straight away. Nothing is deleted." confirm="Suspend" action={setStatus.bind(null, id, "suspended")} />}{(b.status === "suspended" || b.status === "closed") && <RunButton action={setStatus.bind(null, id, "active")}>Reopen</RunButton>}{b.status !== "closed" && <ConfirmButton label={b.status === "pending" ? "Turn down" : "Close"} title={`Close ${b.name}?`} text="The business stops working on PhirSay. Its data is kept, and you can reopen it." confirm="Close business" action={setStatus.bind(null, id, "closed")} />}</>} />
      <div className="grid grid-cols-1 gap-5">
        <Stats><Stat label="Access" value={(access ?? "–").replace(/^./, (c) => c.toUpperCase())} /><Stat label="Plan" value={getPlan(s?.plan ?? "")?.name ?? "–"} note={s?.period_ends_at ? `Paid until ${formatDate(s.period_ends_at)}` : s?.trial_ends_at ? `Trial until ${formatDate(s.trial_ends_at)}` : "Trial not started"} /><Stat label="Members" value={b.memberships[0]?.count ?? 0} /><Stat label="Last scan" value={ago(last?.created_at ?? null)} /></Stats>
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
          <Panel title="People"><ul className={list}>{b.business_members.map((p) => <li key={p.user_id}><p className="font-bold">{p.name} <Badge>{p.role === "owner" ? "Owner" : "Manager"}</Badge></p><p className="break-words text-sm text-slate">{p.email}{p.role === "owner" && `, ${showPhone(b.phone)}`}</p></li>)}</ul>{b.signup_note && <p className="mt-4 whitespace-pre-line"><strong>Their note:</strong> {b.signup_note}</p>}</Panel>
          <Panel title="Extend the trial" text="Adds days after the current end date."><ActionForm action={extendTrial.bind(null, id)} submit="Extend"><TextField name="days" label="Days" type="number" inputMode="numeric" min={1} max={90} defaultValue={7} className="max-w-32" /></ActionForm></Panel>
          <Panel title="Branches and cards"><ul className={list}>{b.branches.map((x) => <li key={x.id}>{x.name}{x.address && `, ${x.address}`} {!x.active && <Badge>Closed</Badge>}</li>)}{b.cards.map((x) => <li key={x.id}>{x.name} <Badge tone={x.status === "live" ? "brand" : "plain"}>{x.status === "live" ? "Live" : x.status === "draft" ? "Draft" : "Archived"}</Badge></li>)}</ul></Panel>
          <Panel title="Invoices">{b.invoices.length ? <ul className={list}>{b.invoices.map((i) => <li key={i.id} className="flex justify-between gap-3"><span>{i.number}, {formatDate(i.created_at)}</span><span><strong>{formatPkr(i.plan_amount + i.setup_amount)}</strong> <Badge>{i.status === "submitted" ? "To check" : i.status === "void" ? "Cancelled" : i.status === "paid" ? "Paid" : "Open"}</Badge></span></li>)}</ul> : <p className="text-slate">No invoices yet.</p>}</Panel>
        </div>
        <Panel title="History"><ul className={list}>{log?.map((a) => <li key={a.id}><strong>{a.action}</strong>{a.detail && `, ${a.detail}`}<span className="block text-sm text-slate">{a.actor}, {formatDateTime(a.created_at)}</span></li>)}</ul></Panel>
      </div>
    </>
  );
}
