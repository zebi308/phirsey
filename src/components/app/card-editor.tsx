"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { saveCard } from "@/app/dashboard/actions";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { controlClass } from "@/components/ui/fields";
import { categories, type CategoryId, type Tone } from "@/data/businesses";
import { cardTypes, levelsOf, type Card, type CardType, type Level } from "@/lib/cards";
import { ActionForm, AreaField, SelectField, TextField } from "./feedback";
import { CardFace, type FaceCard } from "./card-face";

const num = (v: string, fallback: number) => { const n = Math.trunc(Number(v)); return n > 0 ? n : fallback; };

export function CardEditor({ card, business, logo, category, plan }: { card?: Card; business: string; logo: string | null; category: CategoryId; plan: string }) {
  const [type, setType] = useState<CardType>((card?.type as CardType) ?? "stamp");
  const [tone, setTone] = useState<Tone>((card?.tone as Tone) ?? "burgundy");
  const [icon, setIcon] = useState(card?.icon ?? category);
  const [name, setName] = useState(card?.name ?? "");
  const [reward, setReward] = useState(card?.reward ?? "");
  const [goal, setGoal] = useState(String(card?.goal ?? 8));
  const [start, setStart] = useState(String(card?.start_stamps ?? 0));
  const [uses, setUses] = useState(String(card?.use_limit ?? 1));
  const [levels, setLevels] = useState<Level[]>(card?.type === "points" ? levelsOf(card) : [{ points: 50, reward: "" }]);
  const total = Math.min(20, num(goal, 8));
  const face: FaceCard = { type, name: name || "Your card", tone, icon, goal: total, reward: reward || "Your reward", rupees_per_point: null, levels: levels.filter((l) => l.points > 0), use_limit: num(uses, 1) };
  const level = (i: number, change: Partial<Level>) => setLevels(levels.map((l, j) => (j === i ? { ...l, ...change } : l)));
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
      <ActionForm action={saveCard.bind(null, card?.id ?? null)} submit={card ? "Save changes" : "Create card"}>
        <input type="hidden" name="type" value={type} /><input type="hidden" name="tone" value={tone} /><input type="hidden" name="levels" value={JSON.stringify(levels)} />
        {!card && <div><p className="mb-2 font-bold">What kind of card?</p><Segmented label="Card type" value={type} onChange={setType} options={cardTypes.map((t) => ({ value: t.id, label: t.label }))} /><p className="mt-2 text-sm text-slate">{cardTypes.find((t) => t.id === type)?.text}{type === "coupon" && plan === "starter" && " Publishing a coupon needs the Growth plan."}</p></div>}
        <TextField name="name" label="Card name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Coffee card" />
        {type !== "points" && <TextField name="reward" label={type === "stamp" ? "Reward for a full card" : "The offer"} value={reward} onChange={(e) => setReward(e.target.value)} maxLength={80} placeholder={type === "stamp" ? "One free coffee" : "20% off your bill"} />}
        {type === "stamp" && <div className="grid grid-cols-1 gap-5 sm:grid-cols-3"><TextField name="goal" label="Stamps needed" type="number" inputMode="numeric" min={2} max={20} value={goal} onChange={(e) => setGoal(e.target.value)} /><TextField name="start_stamps" label="Starting stamps" type="number" inputMode="numeric" min={0} max={19} value={start} onChange={(e) => setStart(e.target.value)} hint="A gift for joining" /><TextField name="reward_days" label="Reward lasts" optional type="number" inputMode="numeric" min={1} max={365} defaultValue={card?.reward_days ?? ""} hint="Days. Empty means no limit" /></div>}
        {type === "points" && (
          <>
            <TextField name="rupees_per_point" label="Rupees for 1 point" type="number" inputMode="numeric" min={1} defaultValue={card?.rupees_per_point ?? 100} hint="With 100, a Rs 1,550 bill earns 15 points." wrap="max-w-60" />
            <fieldset><legend className="mb-2 font-bold">Rewards</legend>
              <div className="grid gap-2">{levels.map((l, i) => <div key={i} className="grid grid-cols-[6.5rem_1fr_2.75rem] gap-2"><input aria-label={`Points for reward ${i + 1}`} type="number" inputMode="numeric" min={1} value={l.points || ""} onChange={(e) => level(i, { points: Math.trunc(Number(e.target.value)) })} className={controlClass()} /><input aria-label={`Reward ${i + 1}`} value={l.reward} maxLength={80} placeholder="Free dessert" onChange={(e) => level(i, { reward: e.target.value })} className={controlClass()} /><button type="button" aria-label={`Remove reward ${i + 1}`} disabled={levels.length === 1} onClick={() => setLevels(levels.filter((_, j) => j !== i))} className="grid place-items-center disabled:opacity-30"><Trash2 aria-hidden className="size-5" /></button></div>)}</div>
              {levels.length < 6 && <Button variant="outline" size="sm" className="mt-3" onClick={() => setLevels([...levels, { points: (levels.at(-1)?.points ?? 0) + 50, reward: "" }])}><Plus aria-hidden className="size-4" />Add a reward</Button>}
            </fieldset>
          </>
        )}
        {type === "coupon" && <div className="grid grid-cols-1 gap-5 sm:grid-cols-2"><TextField name="use_limit" label="Times each customer can use it" type="number" inputMode="numeric" min={1} max={50} value={uses} onChange={(e) => setUses(e.target.value)} /><TextField name="valid_until" label="Last day" optional type="date" defaultValue={card?.valid_until ?? ""} /></div>}
        <div><p className="mb-2 font-bold">Colour</p><Segmented label="Card colour" value={tone} onChange={setTone} options={[{ value: "burgundy", label: "Burgundy" }, { value: "ink", label: "Black" }, { value: "silver", label: "Silver" }]} /></div>
        <SelectField name="icon" label="Picture" value={icon} onChange={(e) => setIcon(e.target.value)}>{categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</SelectField>
        <AreaField name="description" label="Line on the sign-up page" optional maxLength={200} rows={2} defaultValue={card?.description ?? ""} />
        {type !== "coupon" && <TextField name="birthday_reward" label="Birthday reward" optional maxLength={80} defaultValue={card?.birthday_reward ?? ""} placeholder="A free slice of cake" hint={plan === "growth" ? "Added to the card on their birthday. Lasts 14 days." : "Birthday rewards start working on the Growth plan."} />}
        <AreaField name="terms" label="Terms" optional maxLength={600} defaultValue={card?.terms ?? ""} placeholder="One stamp per visit, with any purchase over Rs 500." />
      </ActionForm>
      <div className="lg:sticky lg:top-8"><p className="mb-3 font-bold">Preview</p><CardFace business={business} logo={logo} card={face} stamps={type === "stamp" ? Math.min(total - 1, Math.max(Number(start) || 0, Math.ceil(total / 2))) : 0} points={type === "points" ? Math.round((levels[0]?.points ?? 0) * 0.6) : 0} className="shadow-card" /></div>
    </div>
  );
}
