import Link from "next/link";
import { ConfirmButton } from "@/components/app/feedback";
import { Badge, Empty, FilterSelect, Filters, PageHead, Pager, Panel, Table, pageOf, type Query } from "@/components/app/parts";
import { formatPkr, getPlan } from "@/data/pricing";
import { formatDate } from "@/lib/format";
import { requireAdmin } from "@/lib/server/auth";
import { serverDb } from "@/lib/server/db";
import { confirmPayment, rejectPayment } from "../actions";

export const metadata = { title: "Payments" };
const size = 25;
const states = [{ value: "submitted", label: "To check" }, { value: "open", label: "Not paid yet" }, { value: "paid", label: "Paid" }, { value: "void", label: "Cancelled" }];
export default async function Payments({ searchParams }: { searchParams: Promise<Query> }) {
  await requireAdmin();
  const all = await searchParams;
  const status = states.find((s) => s.value === all.status)?.value ?? "submitted";
  const page = pageOf(all.page);
  const { data, count, error } = await serverDb().from("invoices").select("*, business:businesses!inner(name)", { count: "exact" }).eq("status", status).order("created_at", { ascending: false }).range((page - 1) * size, page * size - 1);
  if (error && error.code !== "PGRST103") throw error;
  return (
    <>
      <PageHead title="Payments" text="Match each transaction number with your bank before you confirm it." />
      <Panel>
        <Filters path="/admin/payments" query={{ status: all.status }}><FilterSelect name="status" label="Show" value={status} options={states} /></Filters>
        {data?.length ? <Table label="Invoices" head={["Invoice", "Business", "Amount", "Transaction number", ""]}>{data.map((i) => <tr key={i.id}><td><span className="font-bold">{i.number}</span><span className="block text-sm text-slate">{formatDate(i.created_at)}</span></td><td><Link href={`/admin/${i.business_id}`} className="font-medium hover:text-burgundy">{i.business.name}</Link><span className="block text-sm text-slate">{getPlan(i.plan)?.name}, {i.billing}</span></td><td className="font-bold tabular-nums">{formatPkr(i.plan_amount + i.setup_amount)}</td><td className="break-all">{i.reference ?? "–"}</td><td>{i.status === "paid" ? <Badge tone="dark">Paid {formatDate(i.paid_at)}</Badge> : i.status !== "void" && <div className="flex flex-wrap gap-2"><ConfirmButton variant="primary" label="Confirm" title="Confirm this payment?" text={`${formatPkr(i.plan_amount + i.setup_amount)} from ${i.business.name}. Their plan starts straight away.`} confirm="Yes, it arrived" action={confirmPayment.bind(null, i.id)} />{i.status === "submitted" && <ConfirmButton label="Not found" title="Payment not found?" text="The invoice goes back to the owner so they can enter the right number." confirm="Send back" action={rejectPayment.bind(null, i.id)} />}</div>}</td></tr>)}</Table> : <Empty title="Nothing here" text={status === "submitted" ? "Payments waiting for your check are listed here." : "No invoices with this status."} />}
        <Pager path="/admin/payments" query={{ status: all.status }} page={page} size={size} total={count ?? 0} />
      </Panel>
    </>
  );
}
