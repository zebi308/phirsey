import { Download } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BarChart, Heatmap } from "@/components/app/charts";
import { Empty, FilterSelect, Filters, Notice, PageHead, Panel, Stat, Stats, Table, withQuery, type Query } from "@/components/app/parts";
import { ButtonLink } from "@/components/ui/button";
import { formatPkr } from "@/data/pricing";
import { segments, typeLabel } from "@/lib/cards";
import { dayPoint } from "@/lib/report";
import { requireMember } from "@/lib/server/auth";
import { loadReport, ranges } from "@/lib/server/report";

export const metadata = { title: "Reports" };
export default async function Reports({ searchParams }: { searchParams: Promise<Query> }) {
  const m = await requireMember();
  if (!m.canReports) redirect("/dashboard");
  const all = await searchParams;
  const { report: r, query: q, plan, branches, label } = await loadReport(m.business.id, all);
  const growth = plan === "growth";
  const daily = r.daily.length > 92 ? [...new Set(r.daily.map((d) => d.day.slice(0, 7)))].map((month) => ({ month, days: r.daily.filter((d) => d.day.startsWith(month)) })).map(({ month, days }) => ({ short: new Date(`${month}-15`).toLocaleDateString("en-GB", { month: "short" }), label: new Date(`${month}-15`).toLocaleDateString("en-GB", { month: "long", year: "numeric" }), visits: days.reduce((n, d) => n + d.visits, 0), joined: days.reduce((n, d) => n + d.joined, 0) })) : r.daily.map((d) => ({ ...dayPoint(d.day, 0), visits: d.visits, joined: d.joined }));
  const rate = r.active ? `${Math.round((r.returning / r.active) * 100)}%` : "–";
  const members = Object.values(r.segments).reduce((n, v) => n + v, 0);
  return (
    <>
      <PageHead title="Reports" text={label} action={<ButtonLink href={withQuery("/dashboard/reports/export", q, {})} prefetch={false} size="sm" variant="outline"><Download aria-hidden className="size-4" />Download CSV</ButtonLink>} />
      <div className="grid grid-cols-1 gap-5">
        <div className="-mb-5"><Filters path="/dashboard/reports" query={q}><FilterSelect name="range" label="Period" value={q.range ?? "30"} options={ranges} />{branches.length > 1 && <FilterSelect name="branch" label="Branch" value={q.branch} options={[{ value: "", label: "All branches" }, ...branches.map((b) => ({ value: b.id, label: b.name }))]} />}</Filters></div>
        <Stats><Stat label="Visits" value={r.visits} before={r.visits_before} /><Stat label="Customers who came" value={r.active} before={r.active_before} /><Stat label="New members" value={r.joined} before={r.joined_before} /><Stat label="Rewards given" value={r.redeemed} before={r.redeemed_before} /><Stat label="Came back in this period" value={rate} note={`${r.returning.toLocaleString("en-US")} came 2 or more times`} /><Stat label="Stamps added" value={r.stamps} /><Stat label="Rewards waiting" value={r.owed} note="Right now" /><Stat label="Spend on points cards" value={formatPkr(Number(r.spend))} /></Stats>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2"><Panel title="Visits"><BarChart unit="visits" data={daily.map((d) => ({ label: d.label, short: d.short, value: d.visits }))} /></Panel><Panel title="New members"><BarChart unit="new members" data={daily.map((d) => ({ label: d.label, short: d.short, value: d.joined }))} /></Panel></div>
        <Panel title="Your cards">{r.cards.length ? <Table label="Cards" head={["Card", "Customers", "Visits", "Rewards given"]}>{r.cards.map((c) => <tr key={c.id}><td><Link href={`/dashboard/cards/${c.id}`} className="font-bold hover:text-burgundy">{c.name}</Link><span className="block text-sm text-slate">{typeLabel(c.type)}</span></td><td>{c.members}</td><td>{c.visits}</td><td>{c.redeemed}</td></tr>)}</Table> : <Empty title="No cards yet" text="Create a card to see how it does." />}</Panel>
        {growth ? (
          <>
            <Panel title="Busiest times" text="When cards are scanned. Darker means busier."><Heatmap data={r.hours} /></Panel>
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <Panel title="Who’s drifting away" text="All members, grouped by how recently they came.">
                <ul className="grid gap-4">{segments.map((s) => { const n = r.segments[s.id] ?? 0; return <li key={s.id}><Link href={`/dashboard/customers?segment=${s.id}`} className="group block"><span className="flex justify-between gap-3"><span><strong className="group-hover:text-burgundy">{s.label}</strong> <span className="text-sm text-slate">{s.text}</span></span><strong className="tabular-nums">{n}</strong></span><span className="mt-1.5 block h-2.5 overflow-clip rounded-full bg-silver-100"><span className="block h-full rounded-full bg-burgundy" style={{ width: `${members ? (n / members) * 100 : 0}%` }} /></span></Link></li>; })}</ul>
                {Boolean(r.segments.at_risk) && <div className="mt-5"><ButtonLink href="/dashboard/messages?to=at_risk" size="sm" variant="outline">Message customers at risk</ButtonLink></div>}
              </Panel>
              <Panel title="Do new members return?" text="New members by month, and how many came 2 or more times.">{r.retention.length ? <Table narrow label="Returning members" head={["Joined in", "New members", "Came again"]}>{r.retention.map((x) => <tr key={x.month}><td className="font-bold">{new Date(`${x.month}-15`).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</td><td>{x.joined}</td><td>{x.returned} ({Math.round((x.returned / x.joined) * 100)}%)</td></tr>)}</Table> : <Empty title="No members yet" text="This fills in as people join and return." />}</Panel>
            </div>
          </>
        ) : <Notice action={m.isOwner && <ButtonLink href="/dashboard/billing" size="sm">See Growth</ButtonLink>}><strong>Want to see your busiest hours and who’s drifting away?</strong> Advanced reports are part of the Growth plan.</Notice>}
      </div>
    </>
  );
}
