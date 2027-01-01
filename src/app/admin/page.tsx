import Link from "next/link";
import { RunButton } from "@/components/app/feedback";
import { Badge, Empty, FilterSelect, Filters, PageHead, Pager, Panel, Stat, Stats, Table, pageOf, type Query } from "@/components/app/parts";
import { categories } from "@/data/businesses";
import { getPlan } from "@/data/pricing";
import { formatDate, showPhone } from "@/lib/format";
import { requireAdmin } from "@/lib/server/auth";
import { serverDb } from "@/lib/server/db";
import { approve } from "./actions";

export const metadata = { title: "Businesses" };
const size = 25;
const states = ["pending", "active", "suspended", "closed"];
export default async function Admin({ searchParams }: { searchParams: Promise<Query> }) {
  await requireAdmin();
  const all = await searchParams;
  const db = serverDb();
  const page = pageOf(all.page);
  const q: Query = { q: all.q, status: states.includes(all.status ?? "") ? all.status : undefined };
  const head = { count: "exact", head: true } as const;
  let query = db.from("businesses").select("id, name, category, phone, status, created_at, subscriptions(plan, trial_ends_at, period_ends_at), business_members(name, email, role), memberships(count)", { count: "exact" });
  const words = (q.q ?? "").replace(/[%_\\]/g, "").trim().slice(0, 60);
  if (words) query = query.ilike("name", `%${words}%`);
  if (q.status) query = query.eq("status", q.status);
  const [{ data, count, error }, waiting, active, people, checks] = await Promise.all([query.order("created_at", { ascending: false }).range((page - 1) * size, page * size - 1), db.from("businesses").select("id", head).eq("status", "pending"), db.from("businesses").select("id", head).eq("status", "active"), db.from("customers").select("id", head), db.from("invoices").select("id", head).eq("status", "submitted")]);
  if (error && error.code !== "PGRST103") throw error;
  return (
    <>
      <PageHead title="Businesses" text="Review new registrations and look after every business on PhirSay." />
      <div className="grid grid-cols-1 gap-5">
        <Stats><Stat label="Waiting for review" value={waiting.count ?? 0} /><Stat label="Active businesses" value={active.count ?? 0} /><Stat label="Customers" value={people.count ?? 0} /><Stat label="Payments to check" value={checks.count ?? 0} /></Stats>
        <Panel>
          <Filters path="/admin" query={q} search="Search by business name"><FilterSelect name="status" label="Status" value={q.status} options={[{ value: "", label: "All" }, ...states.map((s) => ({ value: s, label: s[0]!.toUpperCase() + s.slice(1) }))]} /></Filters>
          {data?.length ? <Table label="Businesses" head={["Business", "Owner", "Plan", "Members", "Status"]}>{data.map((b) => { const owner = b.business_members.find((x) => x.role === "owner"); const s = b.subscriptions; return <tr key={b.id}><td><Link href={`/admin/${b.id}`} className="font-bold hover:text-burgundy">{b.name}</Link><span className="block text-sm text-slate">{categories.find((c) => c.id === b.category)?.label}, {formatDate(b.created_at)}</span></td><td>{owner?.name}<span className="block text-sm text-slate">{showPhone(b.phone)}</span></td><td>{getPlan(s?.plan ?? "")?.name}<span className="block text-sm text-slate">{s?.period_ends_at ? `Paid until ${formatDate(s.period_ends_at)}` : s?.trial_ends_at ? `Trial until ${formatDate(s.trial_ends_at)}` : ""}</span></td><td>{b.memberships[0]?.count ?? 0}</td><td>{b.status === "pending" ? <RunButton variant="primary" action={approve.bind(null, b.id)}>Approve</RunButton> : <Badge tone={b.status === "active" ? "dark" : "soft"}>{b.status[0]!.toUpperCase() + b.status.slice(1)}</Badge>}</td></tr>; })}</Table> : <Empty title="No businesses here" text="New registrations show up in this list." />}
          <Pager path="/admin" query={q} page={page} size={size} total={count ?? 0} />
        </Panel>
      </div>
    </>
  );
}
