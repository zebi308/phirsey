"use client";

import Link from "next/link";
import { useState } from "react";
import { joinNew, joinReturning, joinSignedIn } from "@/app/c/actions";
import { Segmented } from "@/components/ui/segmented";
import { ActionForm, CheckField, TextField } from "./feedback";

const phoneProps = { name: "phone", label: "Mobile number", type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "0300 1234567" } as const;
const pinProps = { name: "pin", type: "password", inputMode: "numeric", maxLength: 4, pattern: "\\d{4}", className: "max-w-40 tracking-[0.5em]" } as const;

export function JoinFlow({ code, business, signedInAs }: { code: string; business: string; signedInAs?: string }) {
  const [mode, setMode] = useState<"new" | "returning">("new");
  const offers = <CheckField name="consent" label={`Send me offers from ${business}`} hint="Optional. You can switch this off on your card at any time." />;
  const hidden = <input type="hidden" name="code" value={code} />;
  if (signedInAs) return <ActionForm action={joinSignedIn} submit="Get my card" submitting="Making your card"><p>Joining as <strong>{signedInAs}</strong>.</p>{hidden}{offers}</ActionForm>;
  return (
    <div>
      <Segmented label="Are you new to PhirSay?" value={mode} onChange={setMode} options={[{ value: "new", label: "I’m new" }, { value: "returning", label: "I have an account" }]} className="mb-6" />
      {mode === "new" ? (
        <ActionForm key="new" action={joinNew} submit="Get my card" submitting="Making your card">
          {hidden}
          <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />
          <TextField name="name" label="Full name" autoComplete="name" />
          <TextField {...phoneProps} hint="So you never lose your card, even on a new phone." />
          <TextField {...pinProps} label="Choose a 4-digit PIN" autoComplete="new-password" hint="You’ll use it to open your cards on another phone." />
          <fieldset><legend className="mb-2 text-[0.9375rem] font-bold">Birthday <span className="font-normal text-slate">(optional, for birthday treats)</span></legend>
            <div className="grid max-w-sm grid-cols-[1fr_1fr_1.4fr] gap-3">
              <TextField name="day" label="Day" inputMode="numeric" maxLength={2} autoComplete="bday-day" placeholder="14" /><TextField name="month" label="Month" inputMode="numeric" maxLength={2} autoComplete="bday-month" placeholder="03" /><TextField name="year" label="Year" inputMode="numeric" maxLength={4} autoComplete="bday-year" placeholder="1998" />
            </div>
          </fieldset>
          {offers}
          <p className="text-sm text-slate">{business} will see your name, number, birthday and visits. Read the <Link href="/privacy" target="_blank" className="font-bold underline underline-offset-4">Privacy Policy</Link>.</p>
        </ActionForm>
      ) : (
        <ActionForm key="returning" action={joinReturning} submit="Get my card" submitting="Checking"><p className="text-slate">One PhirSay account works at every business.</p>{hidden}<TextField {...phoneProps} /><TextField {...pinProps} label="Your PIN" autoComplete="current-password" />{offers}</ActionForm>
      )}
    </div>
  );
}
