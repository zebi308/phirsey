import { Check } from "lucide-react";
import Link from "next/link";
import { BarChart } from "@/components/app/charts";
import { historyColumns, historyText } from "@/components/app/history";
import { Empty, PageHead, Panel, Stat, Stats } from "@/components/app/parts";
import { ButtonLink } from "@/components/ui/button";
import { addDays, ago, firstName, localDay } from "@/lib/format";
import { dayPoint, type Report } from "@/lib/report";
import { requireMember } from "@/lib/server/auth";
import { userDb } from "@/lib/server/db";

export const metadata = { title: "Overview" };

export default async function Overview() {
  const m = await requireMember();
  const db = await userDb();
  const today = localDay();
  const b = m.business.id;
  const count = { count: "exact", head: true } as const;
  const [report, { data: recent }, members, staff, devices, live, scans, owed] = await Promise.all([
    m.canReports ? db.rpc("report", { p_business: b, p_from: addDays(today, -13), p_to: today }).then((r) => { if (r.error) throw r.error; return r.data as unknown as Report; }) : null,
    db.from("transactions").select(historyColumns).eq("business_id", b).is("undone_at", null).order("created_at", { ascending: false }).limit(7),
    db.from("memberships").select("id", count).eq("business_id", b), db.from("staff").select("id", count).eq("business_id", b), db.from("till_devices").select("id", count).eq("business_id", b).is("revoked_at", null).not("last_seen_at", "is", null),
    db.from("cards").select("id", count).eq("business_id", b).eq("status", "live"), db.from("qr_codes").select("id", count).eq("business_id", b).gt("scans", 0),
    db.from("rewards").select("id", count).eq("business_id", b).eq("status", "ready").or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`),
  ]);
  const steps = [
    { done: Boolean(live.count), label: "Publish your card", href: "/dashboard/cards" }, { done: Boolean(m.business.logo_path), label: "Add your logo", href: "/dashboard/settings" },
    { done: Boolean(staff.count), label: "Add your staff", href: "/dashboard/team" }, { done: Boolean(devices.count), label: "Connect a till device", href: "/dashboard/team#devices" }, { done: Boolean(scans.count), label: "Print and scan your QR code", href: "/dashboard/qr" },
  ];
  const left = steps.filter((s) => !s.done).length;
  const now = report?.daily.at(-1);
  return (
    <>
      <PageHead title={`Salam, ${firstName(m.name)}`} text="Here’s how your regulars are doing." action={<><ButtonLink href="/dashboard/till" size="sm">Open the till</ButtonLink><ButtonLink href="/dashboard/messages" size="sm" variant="outline">Send a message</ButtonLink></>} />
      <div className="grid grid-cols-1 gap-5">
        {m.isOwner && left > 0 && (
          <Panel title="Get ready for your first regular" text={`${steps.length - left} of ${steps.length} done`}>
            <ul className="grid gap-2 sm:grid-cols-2">{steps.map((s) => <li key={s.label}><Link href={s.href} className="leaf-sm flex min-h-13 items-center gap-3 px-4 ring-1 ring-silver-200 hover:ring-ink"><span aria-hidden className={`leaf-dot grid size-7 shrink-0 place-items-center ${s.done ? "bg-burgundy text-white" : "border-2 border-dashed border-silver"}`}>{s.done && <Check className="size-4" strokeWidth={3} />}</span><span className={s.done ? "text-slate" : "font-bold"}>{s.label}</span><span className="sr-only">{s.done ? "(done)" : "(to do)"}</span></Link></li>)}</ul>
          </Panel>
        )}
        <Stats>
          {now && <><Stat label="Visits today" value={now.visits} /><Stat label="New members today" value={now.joined} /></>}
          <Stat label="Members" value={members.count ?? 0} /><Stat label="Rewards waiting" value={owed.count ?? 0} />
        </Stats>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_1fr]">
          {report && <Panel title="Visits, last 14 days" action={<Link href="/dashboard/reports" className="inline-flex min-h-10 items-center font-bold text-burgundy underline underline-offset-4">All reports</Link>}><BarChart unit="visits" data={report.daily.map((d) => dayPoint(d.day, d.visits))} /></Panel>}
          <Panel title="Latest activity">
            {recent?.length ? <ul className="divide-y divide-silver-200">{recent.map((t) => <li key={t.id} className="py-3"><Link href={`/dashboard/customers/${t.membership.membership_id}`} className="font-bold hover:text-burgundy">{t.customer?.name}</Link><p className="text-sm text-slate">{historyText(t)}, {ago(t.created_at)}</p></li>)}</ul> : <Empty title="No visits yet" text="Stamps and rewards show up here as your staff scan cards." />}
          </Panel>
        </div>
      </div>
    </>
  );
}
