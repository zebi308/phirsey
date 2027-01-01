import Link from "next/link";
import { historyColumns, historyText } from "@/components/app/history";
import { Badge, Empty, FilterSelect, Filters, PageHead, Pager, Panel, Table, pageOf, withQuery, type Query } from "@/components/app/parts";
import { formatDateTime } from "@/lib/format";
import { requireMember } from "@/lib/server/auth";
import { userDb } from "@/lib/server/db";

export const metadata = { title: "Activity" };
const size = 30;
const path = "/dashboard/activity";
const kinds = [{ value: "", label: "Everything" }, { value: "stamp", label: "Stamps" }, { value: "points", label: "Points" }, { value: "redeem", label: "Rewards given" }, { value: "coupon", label: "Coupons" }];
const uuid = /^[0-9a-f-]{36}$/;

export default async function Activity({ searchParams }: { searchParams: Promise<Query> }) {
  const m = await requireMember();
  const all = await searchParams;
  const db = await userDb();
  const page = pageOf(all.page);
  const range = [(page - 1) * size, page * size - 1] as const;
  const account = all.view === "account" && m.isOwner;
  const tab = (href: string, label: string, on: boolean) => <Link href={href} aria-current={on ? "page" : undefined} className={`leaf-xs inline-flex min-h-11 items-center px-4 font-bold ${on ? "bg-ink text-white" : "ring-1 ring-inset ring-ink/25 hover:ring-ink"}`}>{label}</Link>;
  const head = <><PageHead title="Activity" text="Every stamp, point and reward, with who did it. Nothing here can be edited." />{m.isOwner && <nav aria-label="Activity type" className="mb-5 flex gap-2">{tab(path, "At the till", !account)}{tab(withQuery(path, {}, { view: "account" }), "Account changes", account)}</nav>}</>;
  if (account) {
    const { data, count } = await db.from("audit_log").select("*", { count: "exact" }).eq("business_id", m.business.id).order("id", { ascending: false }).range(...range);
    return <>{head}<Panel>{data?.length ? <Table label="Account changes" head={["What changed", "Who", "When"]}>{data.map((a) => <tr key={a.id}><td><span className="font-bold">{a.action}</span>{a.detail && <span className="block text-sm text-slate">{a.detail}</span>}</td><td>{a.actor}</td><td className="text-slate">{formatDateTime(a.created_at)}</td></tr>)}</Table> : <Empty title="No changes yet" text="Changes to cards, team and settings are listed here." />}<Pager path={path} query={{ view: "account" }} page={page} size={size} total={count ?? 0} /></Panel></>;
  }
  const [{ data: staff }, { data: branches }] = await Promise.all([db.from("staff").select("id, name").eq("business_id", m.business.id).order("name"), db.from("branches").select("id, name").eq("business_id", m.business.id).order("created_at")]);
  const q: Query = { kind: kinds.some((k) => k.value && k.value === all.kind) ? all.kind : undefined, staff: uuid.test(all.staff ?? "") ? all.staff : undefined, branch: uuid.test(all.branch ?? "") ? all.branch : undefined };
  let query = db.from("transactions").select(historyColumns, { count: "exact" }).eq("business_id", m.business.id);
  if (q.kind) query = query.eq("kind", q.kind);
  if (q.staff) query = query.eq("staff_id", q.staff);
  if (q.branch) query = query.eq("branch_id", q.branch);
  const { data, count, error } = await query.order("created_at", { ascending: false }).range(...range);
  if (error && error.code !== "PGRST103") throw error;
  return (
    <>{head}
      <Panel>
        <Filters path={path} query={q}><FilterSelect name="kind" label="Show" value={q.kind} options={kinds} /><FilterSelect name="staff" label="Staff" value={q.staff} options={[{ value: "", label: "Anyone" }, ...(staff ?? []).map((s) => ({ value: s.id, label: s.name }))]} /><FilterSelect name="branch" label="Branch" value={q.branch} options={[{ value: "", label: "All branches" }, ...(branches ?? []).map((b) => ({ value: b.id, label: b.name }))]} /></Filters>
        {data?.length ? <Table label="Activity" head={["What happened", "Customer", "Staff", "When"]}>{data.map((t) => <tr key={t.id}><td><span className={t.undone_at ? "text-slate line-through" : "font-bold"}>{historyText(t)}</span>{t.undone_at && <span className="ml-2"><Badge>Undone</Badge></span>}<span className="block text-sm text-slate">{t.card?.name}</span></td><td><Link href={`/dashboard/customers/${t.membership.membership_id}`} className="font-medium hover:text-burgundy">{t.customer?.name}</Link></td><td>{t.staff?.name ?? "Dashboard"}{t.branch && <span className="block text-sm text-slate">{t.branch.name}</span>}</td><td className="text-slate">{formatDateTime(t.created_at)}</td></tr>)}</Table> : <Empty title="Nothing yet" text="Every scan at the till is recorded here." />}
        <Pager path={path} query={q} page={page} size={size} total={count ?? 0} />
      </Panel>
    </>
  );
}
