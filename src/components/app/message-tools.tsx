"use client";

import { useEffect, useState } from "react";
import { countAudience, saveAutomation, sendMessage } from "@/app/dashboard/messages/actions";
import { Segmented } from "@/components/ui/segmented";
import { plural } from "@/lib/format";
import { ActionForm, AreaField, ModalButton, SelectField, TextField } from "./feedback";

export type AudienceGroup = { label: string; options: { value: string; label: string }[] };
const fill = (body: string, business: string) => body.replaceAll("{first_name}", "Ayesha").replaceAll("{business}", business).replaceAll("{reward}", "your reward");

function Phone({ business, body }: { business: string; body: string }) {
  return <div aria-hidden className="leaf-lg bg-ink p-5 pb-16 pt-12 text-white"><p className="text-center font-display text-5xl font-extrabold tracking-tight">6:30</p><div className="mt-8 rounded-2xl bg-white/15 p-4"><p className="flex justify-between gap-3 text-sm"><strong className="truncate">{business}</strong><span className="text-silver">now</span></p><p className="mt-1 break-words leading-snug">{body || "Your message shows here."}</p></div></div>;
}

export function MessageComposer({ business, groups, initial, canSchedule }: { business: string; groups: AudienceGroup[]; initial: string; canSchedule: boolean }) {
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState(initial);
  const [when, setWhen] = useState<"now" | "later">("now");
  const [count, setCount] = useState<{ for: string; n: number | null } | null>(null);
  const [round, setRound] = useState(0);
  useEffect(() => {
    let current = true;
    countAudience(audience).then((n) => { if (current) setCount({ for: audience, n }); }, () => {});
    return () => { current = false; };
  }, [audience, round]);
  const ready = count?.for === audience ? count.n : null;
  return (
    <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <ActionForm key={round} action={sendMessage} submit={when === "later" ? "Schedule message" : ready === null ? "Send message" : `Send to ${plural(ready, "customer")}`} submitting="Sending" onDone={() => { setBody(""); setWhen("now"); setRound(round + 1); }}>
        <SelectField name="audience" label="Who gets it" value={audience} onChange={(e) => setAudience(e.target.value)}>{groups.map((g) => <optgroup key={g.label} label={g.label}>{g.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</optgroup>)}</SelectField>
        <p aria-live="polite" className="-mt-2 text-sm text-slate">{ready === null ? "Counting people." : ready === 0 ? "No one can get this right now. People must say yes to offers, and have had no message in the last 12 hours." : `${plural(ready, "person", "people")} said yes to offers and can get this now.`}</p>
        <AreaField name="body" label="Message" maxLength={150} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Salam {first_name}! Fresh cardamom buns are out until 6pm today." hint={`${150 - body.length} characters left. {first_name} becomes their name.`} />
        {canSchedule && <div><p className="mb-2 font-bold">When</p><Segmented label="When to send" value={when} onChange={setWhen} options={[{ value: "now", label: "Now" }, { value: "later", label: "Later" }]} className="max-w-xs" /></div>}
        <input type="hidden" name="when" value={when} />
        {when === "later" && <TextField name="at" label="Day and time" type="datetime-local" hint="Between 9am and 8pm, Pakistan time." className="max-w-72" />}
      </ActionForm>
      <Phone business={business} body={fill(body, business)} />
    </div>
  );
}
export function AutomationForm({ kind, body, days }: { kind: string; body: string; days: number }) {
  return <ModalButton size="sm" variant="outline" label="Edit" title="Edit message">{(close) => <ActionForm action={saveAutomation.bind(null, kind)} submit="Save" onDone={close}><AreaField name="body" label="Message" maxLength={150} rows={4} defaultValue={body} hint="You can use {first_name}, {business} and {reward}." />{kind === "winback" && <TextField name="days" label="Days since their last visit" type="number" inputMode="numeric" min={7} max={365} defaultValue={days} className="max-w-40" />}</ActionForm>}</ModalButton>;
}
