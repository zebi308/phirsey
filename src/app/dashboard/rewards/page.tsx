import Link from "next/link";
import { Badge, Empty, FilterSelect, Filters, PageHead, Pager, Panel, Table, pageOf, type Query } from "@/components/app/parts";
import { formatDate } from "@/lib/format";
import { requireMember } from "@/lib/server/auth";
import { userDb } from "@/lib/server/db";

export const metadata = { title: "Rewards" };
const size = 25;
const path = "/dashboard/rewards";
const sources: Record<string, string> = { card: "Full card", points: "Points", birthday: "Birthday", gift: "Gift" };
const states = [{ value: "ready", label: "Waiting" }, { value: "redeemed", label: "Given" }, { value: "expired", label: "Expired" }, { value: "all", label: "All" }];

export default async function Rewards({ searchParams }: { searchParams: Promise<Query> }) {
  const m = await requireMember();
  const all = await searchParams;
  const status = states.find((s) => s.value === all.status)?.value ?? "ready";
  const source = sources[all.source ?? ""] ? all.source : undefined;
  const page = pageOf(all.page);
  const now = new Date().toISOString();
  let query = (await userDb()).from("rewards").select("id, title, status, source, earned_at, expires_at, redeemed_at, customer:customers!inner(name), pass:passes!inner(membership_id)", { count: "exact" }).eq("business_id", m.business.id).neq("status", "void");
  if (status === "ready") query = query.eq("status", "ready").or(`expires_at.is.null,expires_at.gt.${now}`);
  else if (status === "redeemed") query = query.eq("status", "redeemed");
  else if (status === "expired") query = query.or(`status.eq.expired,and(status.eq.ready,expires_at.lt.${now})`);
  if (source) query = query.eq("source", source);
  const { data, count, error } = await query.order(status === "redeemed" ? "redeemed_at" : "earned_at", { ascending: false }).range((page - 1) * size, page * size - 1);
  if (error && error.code !== "PGRST103") throw error;
  const q = { status: all.status, source };
  return (
    <>
      <PageHead title="Rewards" text="What you owe your regulars, and what you’ve already given." />
      <Panel>
        <Filters path={path} query={q}><FilterSelect name="status" label="Show" value={status} options={states} /><FilterSelect name="source" label="Earned from" value={source} options={[{ value: "", label: "Anything" }, ...Object.entries(sources).map(([value, label]) => ({ value, label }))]} /></Filters>
        {!data?.length ? <Empty title="Nothing here" text={status === "ready" ? "When someone fills a card, their reward waits here until you give it." : "No rewards match these filters."} /> : (
          <Table label="Rewards" head={["Reward", "Customer", "Earned", "Status"]}>{data.map((r) => { const expired = r.status === "expired" || (r.status === "ready" && r.expires_at && r.expires_at < now); return <tr key={r.id}><td><span className="font-bold">{r.title}</span><span className="block text-sm text-slate">{sources[r.source]}</span></td><td><Link href={`/dashboard/customers/${r.pass.membership_id}`} className="font-medium hover:text-burgundy">{r.customer.name}</Link></td><td className="text-slate">{formatDate(r.earned_at)}</td><td>{r.status === "redeemed" ? <><Badge tone="dark">Given</Badge> <span className="text-sm text-slate">{formatDate(r.redeemed_at)}</span></> : expired ? <Badge>Expired</Badge> : <><Badge tone="brand">Waiting</Badge>{r.expires_at && <span className="ml-2 text-sm text-slate">until {formatDate(r.expires_at)}</span>}</>}</td></tr>; })}</Table>
        )}
        <Pager path={path} query={q} page={page} size={size} total={count ?? 0} />
      </Panel>
    </>
  );
}
