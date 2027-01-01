import { ConfirmButton, Switch } from "@/components/app/feedback";
import { AutomationForm, MessageComposer, type AudienceGroup } from "@/components/app/message-tools";
import { Badge, Empty, Notice, PageHead, Pager, Panel, pageOf, type Query } from "@/components/app/parts";
import { ButtonLink } from "@/components/ui/button";
import { segmentLabel, segments } from "@/lib/cards";
import { formatDateTime, plural } from "@/lib/format";
import { isOpen, requireMember } from "@/lib/server/auth";
import { serverDb, userDb } from "@/lib/server/db";
import { cancelMessage, toggleAutomation } from "./actions";

export const metadata = { title: "Messages" };
const size = 10;
const kinds = [
  { id: "welcome", label: "Welcome", text: "An hour after someone joins.", growth: false }, { id: "almost", label: "Almost there", text: "The day after a visit, when one more stamp fills the card.", growth: false }, { id: "reward", label: "Reward reminder", text: "When a reward has waited 2 weeks, or expires within 7 days.", growth: false },
  { id: "birthday", label: "Birthday", text: "On their birthday, at 10am.", growth: true }, { id: "winback", label: "We miss you", text: "When a regular hasn’t been in for a while.", growth: true },
];

export default async function Messages({ searchParams }: { searchParams: Promise<Query> }) {
  const m = await requireMember();
  const all = await searchParams;
  const page = pageOf(all.page);
  const db = await userDb();
  const b = m.business.id;
  const [{ data: sub }, { data: cards }, { data: tagged }, { data: automations }, { data: messages, count }, { count: reach }] = await Promise.all([
    serverDb().from("subscriptions").select("plan").eq("business_id", b).single(), db.from("cards").select("id, name").eq("business_id", b).neq("status", "draft"), db.from("memberships").select("tags").eq("business_id", b).not("tags", "eq", "{}").limit(1000),
    db.from("automations").select("*").eq("business_id", b), db.from("messages").select("*", { count: "exact" }).eq("business_id", b).order("created_at", { ascending: false }).range((page - 1) * size, page * size - 1),
    db.from("memberships").select("id", { count: "exact", head: true }).eq("business_id", b).eq("offers_consent", true),
  ]);
  const growth = sub?.plan === "growth";
  const tags = [...new Set(tagged?.flatMap((t) => t.tags))].sort();
  const groups: AudienceGroup[] = [
    { label: "Everyone", options: [{ value: "all", label: "All customers" }, { value: "reward", label: "People with a reward waiting" }, { value: "birthday", label: "Birthdays this month" }] },
    { label: "By visits", options: segments.map((s) => ({ value: `segment:${s.id}`, label: `${s.label}: ${s.text.toLowerCase()}` })) },
    ...(cards?.length ? [{ label: "By card", options: cards.map((c) => ({ value: `card:${c.id}`, label: c.name })) }] : []), ...(tags.length ? [{ label: "By tag", options: tags.map((t) => ({ value: `tag:${t}`, label: t })) }] : []),
  ];
  const names = Object.fromEntries(groups.flatMap((g) => g.options).map((o) => [o.value, o.label]));
  const who = (a: unknown) => { const x = a as { type: string; value?: string }; return x.type === "segment" ? `${segmentLabel(x.value!)} customers` : names[x.value ? `${x.type}:${x.value}` : x.type] ?? "Some customers"; };
  return (
    <>
      <PageHead title="Messages" text={`${plural(reach ?? 0, "customer has", "customers have")} said yes to offers. Messages show on their card, and on their phone if alerts are on.`} />
      <div className="grid grid-cols-1 gap-5">
        {m.canEdit && <Panel title="Send a message" text="Up to 5 a day, and each person gets at most one every 12 hours.">{isOpen(m.access) ? <MessageComposer business={m.business.name} groups={groups} canSchedule={growth} initial={segments.some((s) => s.id === all.to) ? `segment:${all.to}` : "all"} /> : <p className="text-slate">You can send messages once your business is approved and your plan is active.</p>}</Panel>}
        <Panel title="Automatic messages" text="Written once, sent at the right moment between 9am and 8pm. No one gets more than one a day.">
          {!growth && <div className="mb-4"><Notice action={m.isOwner && <ButtonLink href="/dashboard/billing" size="sm">See Growth</ButtonLink>}>Birthday and win-back messages are part of the Growth plan.</Notice></div>}
          <ul className="divide-y divide-silver-200 border-y border-silver-200">{kinds.map((k) => { const a = automations?.find((x) => x.kind === k.id); if (!a) return null; const locked = k.growth && !growth; return <li key={k.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4"><div className="min-w-0 flex-1 basis-64"><p className="font-bold">{k.label} {locked && <Badge tone="soft">Growth</Badge>}</p><p className="text-sm text-slate">{k.id === "winback" ? `${a.days} days after their last visit.` : k.text}</p><p className="mt-1.5">“{a.body}”</p></div><div className="flex items-center gap-4">{m.canEdit && <AutomationForm kind={k.id} body={a.body} days={a.days} />}<Switch checked={a.enabled && !locked} disabled={!m.canEdit || locked} label={`${k.label} message`} action={toggleAutomation.bind(null, k.id)} /></div></li>; })}</ul>
        </Panel>
        <Panel title="Sent and scheduled">
          {messages?.length ? <ul className="divide-y divide-silver-200 border-y border-silver-200">{messages.map((x) => <li key={x.id} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 py-4"><div className="min-w-0 flex-1 basis-64"><p className="font-medium">{x.body}</p><p className="mt-1 text-sm text-slate">{x.kind === "manual" ? who(x.audience) : `Automatic: ${kinds.find((k) => k.id === x.kind)?.label}`}, {formatDateTime(x.sent_at ?? x.scheduled_at)}</p></div>{x.status === "sent" ? <span className="text-sm font-bold">{plural(x.recipients, "person", "people")}</span> : x.status === "cancelled" ? <Badge>Cancelled</Badge> : <div className="flex items-center gap-3"><Badge tone="soft">Scheduled</Badge>{m.canEdit && <ConfirmButton label="Cancel" title="Cancel this message?" text="It won’t be sent." confirm="Cancel message" action={cancelMessage.bind(null, x.id)} />}</div>}</li>)}</ul> : <Empty title="No messages yet" text="A short, friendly note is often enough to bring someone back." />}
          <Pager path="/dashboard/messages" query={{}} page={page} size={size} total={count ?? 0} />
        </Panel>
      </div>
    </>
  );
}
