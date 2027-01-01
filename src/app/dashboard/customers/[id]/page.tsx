import { notFound } from "next/navigation";
import { ActionForm, AreaField, ConfirmButton, TextField } from "@/components/app/feedback";
import { CardFace } from "@/components/app/card-face";
import { historyColumns, historyText } from "@/components/app/history";
import { Badge, Empty, PageHead, Panel, Stat, Stats } from "@/components/app/parts";
import { segmentLabel } from "@/lib/cards";
import { ago, formatDate, formatDateTime, showCode, showPhone } from "@/lib/format";
import { requireMember } from "@/lib/server/auth";
import { userDb } from "@/lib/server/db";
import { logoUrl } from "@/lib/server/pass";
import { giftReward, removeMember, saveMember } from "../../actions";
import { GiftButton } from "./gift";

export const metadata = { title: "Customer" };

export default async function Customer({ params }: { params: Promise<{ id: string }> }) {
  const m = await requireMember();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = await userDb();
  const { data: c } = await db.from("member_list").select("*").eq("id", id).eq("business_id", m.business.id).maybeSingle();
  if (!c) notFound();
  const [{ data: passes }, { data: history }] = await Promise.all([
    db.from("passes").select("id, code, stamps, points, uses, card:cards!inner(*), rewards(id, title, status, expires_at)").eq("membership_id", id).order("created_at"),
    db.from("transactions").select(historyColumns).eq("business_id", m.business.id).eq("customer_id", c.customer_id!).order("created_at", { ascending: false }).limit(50),
  ]);
  return (
    <>
      <PageHead back={{ href: "/dashboard/customers", label: "Customers" }} title={c.name!} text={<span className="flex flex-wrap items-center gap-x-4 gap-y-2"><a href={`tel:${c.phone}`} className="font-bold text-ink underline underline-offset-4">{showPhone(c.phone)}</a>{c.birthday && <span>Birthday {new Date(`${c.birthday}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}</span>}<Badge tone="soft">{segmentLabel(c.segment)}</Badge></span>} />
      <div className="grid grid-cols-1 gap-5">
        <Stats><Stat label="Visits" value={c.visits ?? 0} /><Stat label="Last visit" value={ago(c.last_visit_at)} /><Stat label="Joined" value={formatDate(c.joined_at)} /><Stat label="Offers" value={c.offers_consent ? "Yes" : "No"} note="Only they can change this" /></Stats>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="grid grid-cols-1 content-start gap-5">
            {passes?.map((p) => (
              <Panel key={p.id} title={p.card.name} text={`Card code ${showCode(p.code)}`} action={m.canEdit && <GiftButton action={giftReward.bind(null, p.id)} />}>
                <CardFace business={m.business.name} logo={logoUrl(m.business.logo_path)} card={p.card} stamps={p.stamps} points={p.points} uses={p.uses} className="max-w-sm" />
                {p.rewards.length > 0 && <ul className="mt-4 divide-y divide-silver-200">{p.rewards.map((r) => <li key={r.id} className="flex justify-between gap-3 py-2.5"><span className="font-medium">{r.title}</span><span className="text-slate">{r.status === "ready" ? (r.expires_at ? `Ready until ${formatDate(r.expires_at)}` : "Ready") : r.status === "redeemed" ? "Given" : r.status === "void" ? "Undone" : "Expired"}</span></li>)}</ul>}
              </Panel>
            ))}
          </div>
          <div className="grid grid-cols-1 content-start gap-5">
            <Panel title="Notes and tags" text="Only your team sees these."><ActionForm action={saveMember.bind(null, id)} submit="Save"><TextField name="tags" label="Tags" defaultValue={c.tags?.join(", ")} hint="Separate tags with commas. You can send messages to a tag." /><AreaField name="note" label="Note" maxLength={500} defaultValue={c.note ?? ""} /></ActionForm></Panel>
            <Panel title="History">{history?.length ? <ul className="divide-y divide-silver-200">{history.map((t) => <li key={t.id} className="py-3"><p className={t.undone_at ? "text-slate line-through" : "font-medium"}>{historyText(t)}</p><p className="text-sm text-slate">{formatDateTime(t.created_at)}{t.staff && `, by ${t.staff.name}`}{t.branch && `, ${t.branch.name}`}{t.undone_at && ", undone"}</p></li>)}</ul> : <Empty title="No visits yet" text="Their stamps and rewards will show up here." />}</Panel>
            {m.isOwner && <Panel title="Remove this customer" text="Use this if someone asks you to delete their data."><ConfirmButton label="Remove customer" title={`Remove ${c.name}?`} text="Their cards, stamps, rewards and history at your business are deleted for good. This can’t be undone." confirm="Remove for good" action={removeMember.bind(null, id)} /></Panel>}
          </div>
        </div>
      </div>
    </>
  );
}
