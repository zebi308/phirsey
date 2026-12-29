"use client";

import clsx from "clsx";
import { useState, type CSSProperties } from "react";
import { categories, type CategoryId, type Tone } from "@/data/businesses";
import { ButtonLink } from "@/components/ui/button";
import { Field, Select, controlClass } from "@/components/ui/fields";
import { CategoryIcon } from "./category-icon";
import { StampRow } from "./stamp-row";
import { cardTone } from "./loyalty-card";

const tones: { id: Tone; label: string }[] = [{ id: "burgundy", label: "Burgundy" }, { id: "ink", label: "Black" }, { id: "silver", label: "Silver" }];
const MIN = 4, MAX = 12;

/** Lets an owner sketch a programme before registering. The idea carries into the form as a note. */
export function ProgrammeBuilder() {
  const [name, setName] = useState("Your business");
  const [category, setCategory] = useState<CategoryId>("coffee");
  const [stamps, setStamps] = useState(6);
  const [reward, setReward] = useState("One free coffee");
  const [tone, setTone] = useState<Tone>("burgundy");
  const [visits, setVisits] = useState(2);
  const shown = Math.min(visits, stamps);
  const idea = `${stamps} stamps for: ${reward.trim() || "a reward"}`;

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      <form onSubmit={(e) => e.preventDefault()} className="grid content-start gap-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field id="builder-name" label="Business name">
            <input id="builder-name" className={controlClass()} value={name} maxLength={28} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field id="builder-type" label="Business type">
            <Select id="builder-type" value={category} onChange={(e) => setCategory(e.target.value as CategoryId)}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </Select>
          </Field>
        </div>
        <Field id="builder-stamps" label={`Stamps needed: ${stamps}`}>
          <input id="builder-stamps" type="range" min={MIN} max={MAX} value={stamps} onChange={(e) => setStamps(Number(e.target.value))} className="range mt-2 w-full" style={{ "--fill": `${((stamps - MIN) / (MAX - MIN)) * 100}%` } as CSSProperties} />
        </Field>
        <Field id="builder-reward" label="Reward">
          <input id="builder-reward" className={controlClass()} value={reward} maxLength={40} onChange={(e) => setReward(e.target.value)} />
        </Field>
        <fieldset>
          <legend className="mb-2 text-[0.9375rem] font-bold">Card colour</legend>
          <div className="flex flex-wrap gap-2">
            {tones.map((t) => (
              <label key={t.id} className={clsx("leaf-xs inline-flex min-h-12 cursor-pointer items-center gap-2.5 px-4 font-bold ring-inset transition-shadow has-focus-visible:outline-3 has-focus-visible:outline-burgundy-bright", tone === t.id ? "ring-2 ring-ink" : "ring-1 ring-ink/25 hover:ring-ink")}>
                <input type="radio" name="tone" className="sr-only" checked={tone === t.id} onChange={() => setTone(t.id)} />
                <span aria-hidden className={clsx("leaf-dot size-5", { burgundy: "bg-burgundy", ink: "bg-ink", silver: "bg-silver" }[t.id])} />{t.label}
              </label>
            ))}
          </div>
        </fieldset>
      </form>
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className={clsx("leaf-lg flex min-h-80 flex-col p-7 shadow-lift transition-colors duration-300 sm:p-9", cardTone[tone])}>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="break-words font-display text-3xl font-extrabold leading-tight tracking-tight">{name.trim() || "Your business"}</p>
              <p className="mt-1 opacity-80">{categories.find((c) => c.id === category)?.label}</p>
            </div>
            <span className={clsx("leaf-dot grid size-16 shrink-0 place-items-center", { burgundy: "bg-white text-burgundy", ink: "bg-burgundy text-white", silver: "bg-ink text-white" }[tone])}><CategoryIcon category={category} className="size-8" /></span>
          </div>
          <StampRow total={stamps} filled={shown} tone={tone} category={category} size="lg" className="mt-auto pt-8" />
          <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2">
            <p className="break-words text-lg font-bold">{reward.trim() || "Your reward"}</p>
            <p className="tabular-nums opacity-85">{shown === stamps ? "Unlocked" : `${stamps - shown} to go`}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href={`/register?idea=${encodeURIComponent(idea)}`} arrow>Register with this idea</ButtonLink>
          <button type="button" onClick={() => setVisits(shown === stamps ? 0 : shown + 1)} className="min-h-12 px-3 font-bold text-burgundy underline underline-offset-4">{shown === stamps ? "Reset stamps" : "Add a stamp"}</button>
        </div>
      </div>
    </div>
  );
}
