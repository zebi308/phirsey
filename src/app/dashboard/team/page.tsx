import { redirect } from "next/navigation";
import { ConfirmButton, RunButton } from "@/components/app/feedback";
import { Badge, Empty, PageHead, Panel } from "@/components/app/parts";
import { AddDevice, ManagerForm, NewDeviceLink, StaffForm } from "@/components/app/team-tools";
import { ago } from "@/lib/format";
import { requireMember } from "@/lib/server/auth";
import { userDb } from "@/lib/server/db";
import { deleteStaff, removeManager, revokeDevice, setStaffActive } from "../actions";

export const metadata = { title: "Team" };
const row = "flex flex-wrap items-center justify-between gap-x-5 gap-y-3 py-4";

export default async function Team() {
  const m = await requireMember();
  if (!m.isOwner) redirect("/dashboard");
  const db = await userDb();
  const b = m.business.id;
  const [{ data: staff }, { data: devices }, { data: managers }, { data: branches }] = await Promise.all([
    db.from("staff").select("*").eq("business_id", b).order("active", { ascending: false }).order("name"), db.from("till_devices").select("*, branch:branches(name)").eq("business_id", b).is("revoked_at", null).order("created_at"),
    db.from("business_members").select("*").eq("business_id", b).eq("role", "manager").order("created_at"), db.from("branches").select("id, name").eq("business_id", b).eq("active", true).order("created_at"),
  ]);
  return (
    <>
      <PageHead title="Team" text="Staff sign in at the till with a PIN. Managers log in here with an email." />
      <div className="grid grid-cols-1 gap-5">
        <Panel title="Staff" action={<StaffForm />}>
          {staff?.length ? <ul className="divide-y divide-silver-200 border-y border-silver-200">{staff.map((s) => <li key={s.id} className={row}><div className="min-w-0 flex-1 basis-48"><p className="font-bold">{s.name} {!s.active && <Badge>Switched off</Badge>}</p><p className="text-sm text-slate">{[s.job, s.can_stamp && "adds stamps", s.can_redeem && "gives rewards"].filter(Boolean).join(", ") || "No permissions"}</p></div><div className="flex flex-wrap gap-2"><StaffForm staff={s} /><RunButton action={setStaffActive.bind(null, s.id, !s.active)}>{s.active ? "Switch off" : "Switch on"}</RunButton><ConfirmButton label="Delete" title={`Delete ${s.name}?`} text="They can’t sign in any more. Their past actions stay in your history without a name. To keep the name, switch them off instead." confirm="Delete for good" action={deleteStaff.bind(null, s.id)} /></div></li>)}</ul> : <Empty title="No staff yet" text="Add the people who work at your counter. Each gets their own PIN, so you always know who added a stamp." />}
        </Panel>
        <Panel id="devices" title="Till devices" text="A phone or tablet that stays at the counter for scanning cards." action={Boolean(branches?.length) && <AddDevice branches={branches!} />}>
          {devices?.length ? <ul className="divide-y divide-silver-200 border-y border-silver-200">{devices.map((d) => <li key={d.id} className={row}><div><p className="font-bold">{d.name}</p><p className="text-sm text-slate">{d.branch?.name ?? "No branch"}, {d.last_seen_at ? `last used ${ago(d.last_seen_at).toLowerCase()}` : "not connected yet"}</p></div><div className="flex flex-wrap gap-2"><NewDeviceLink id={d.id} /><ConfirmButton label="Disconnect" title={`Disconnect ${d.name}?`} text="It stops working as a till straight away. You can add it again later." confirm="Disconnect" action={revokeDevice.bind(null, d.id)} /></div></li>)}</ul> : <Empty title="No devices yet" text="Connect a phone or tablet, or use the Till page here in the dashboard." />}
        </Panel>
        <Panel title="Managers" text="People who help you run the programme." action={<ManagerForm />}>
          {managers?.length ? <ul className="divide-y divide-silver-200 border-y border-silver-200">{managers.map((x) => <li key={x.user_id} className={row}><div className="min-w-0"><p className="font-bold">{x.name}</p><p className="break-words text-sm text-slate">{x.email}. {x.can_edit ? "Edits cards and messages" : "Till and customers only"}{x.can_reports && ", sees reports"}</p></div><div className="flex flex-wrap gap-2"><ManagerForm manager={x} /><ConfirmButton label="Remove" title={`Remove ${x.name}?`} text="Their login is deleted straight away." confirm="Remove" action={removeManager.bind(null, x.user_id)} /></div></li>)}</ul> : <p className="text-slate">You’re the only one with a dashboard login.</p>}
        </Panel>
      </div>
    </>
  );
}
