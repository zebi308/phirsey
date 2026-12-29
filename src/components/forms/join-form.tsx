"use client";

import { Wallet } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { coffeeHouse } from "@/data/businesses";
import { parsePhone, validateBirthDate, validateName } from "@/lib/validation";
import { WalletPass } from "@/components/product/wallet-pass";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, FieldError, controlClass, describedBy } from "@/components/ui/fields";

const empty = { name: "", day: "", month: "", year: "", mobile: "" };
type Values = typeof empty;
type Errors = { name?: string; birth?: string; mobile?: string };

const validate = (v: Values): Errors => {
  const phone = parsePhone(v.mobile);
  return { name: validateName(v.name, "your full name"), birth: validateBirthDate(v.day, v.month, v.year), mobile: phone.ok ? undefined : phone.error };
};

/** Each device gets its own wallet. Computers see both options. */
const walletsForDevice = () => {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return ["Google Wallet"];
  if (/iphone|ipad|ipod/i.test(ua)) return ["Apple Wallet"];
  return ["Apple Wallet", "Google Wallet"];
};

const dateParts = [
  { key: "day", label: "Day", placeholder: "14", length: 2, autoComplete: "bday-day" },
  { key: "month", label: "Month", placeholder: "03", length: 2, autoComplete: "bday-month" },
  { key: "year", label: "Year", placeholder: "1998", length: 4, autoComplete: "bday-year" },
] as const;

export function JoinForm() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [wallets, setWallets] = useState<string[] | null>(null);
  const [tapped, setTapped] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => { if (wallets) heading.current?.focus(); }, [wallets]);

  const change = (key: keyof Values, value: string) => {
    const next = { ...values, [key]: value };
    setValues(next);
    const field = key === "name" || key === "mobile" ? key : "birth";
    if (errors[field]) setErrors({ ...errors, [field]: validate(next)[field] });
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const first = found.name ? "name" : found.birth ? "day" : found.mobile ? "mobile" : null;
    if (first) document.getElementById(first)?.focus();
    else { setTapped(""); setWallets(walletsForDevice()); }
  };

  if (wallets) {
    return (
      <div>
        <h1 ref={heading} tabIndex={-1} className="break-words font-display text-4xl font-extrabold leading-tight tracking-tight focus:outline-none sm:text-5xl">Your card is ready, {values.name.trim().split(/\s+/)[0]}</h1>
        <p className="lead mt-4 text-slate"><strong className="text-ink">This is a preview, so nothing was sent or saved.</strong> At launch, this is where you’ll add the card to your phone’s wallet.</p>
        <div className="mt-8 grid items-center gap-8 sm:grid-cols-[17rem_1fr]">
          <WalletPass programme={coffeeHouse} filled={0} name={values.name.trim()} className="w-full max-w-[17rem] shadow-card" />
          <div className="grid gap-3">
            {wallets.map((w) => <Button key={w} variant="dark" onClick={() => setTapped(w)}><Wallet aria-hidden className="size-4.5" />Add to {w}</Button>)}
            <p aria-live="polite" className="min-h-12 text-sm text-slate">{tapped ? `Preview only: this button will add your card to ${tapped} once PhirSay launches.` : "On your next visit, scan the same QR code to collect a stamp."}</p>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap gap-3"><ButtonLink href="/how-it-works" variant="outline" arrow>See how it works</ButtonLink><Button variant="outline" onClick={() => setWallets(null)}>Edit details</Button></div>
      </div>
    );
  }
  return (
    <div>
      <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Get your loyalty card</h1>
      <p className="lead mt-4 text-slate">This is the page you’ll see after scanning a café’s QR code for the first time. Try it with our sample Coffee House.</p>
      <form noValidate onSubmit={submit} className="mt-8 grid gap-6">
        <Field id="name" label="Full name" required error={errors.name}>
          <input id="name" autoComplete="name" placeholder="Your full name" value={values.name} aria-required aria-invalid={!!errors.name} aria-describedby={describedBy("name", errors.name)} className={controlClass(!!errors.name)} onChange={(e) => change("name", e.target.value)} />
        </Field>
        <fieldset aria-describedby={describedBy("birth", errors.birth)}>
          <legend className="mb-2 text-[0.9375rem] font-bold">Date of birth<span aria-hidden className="text-burgundy"> *</span></legend>
          <div className="grid max-w-sm grid-cols-[1fr_1fr_1.4fr] gap-3">
            {dateParts.map((p) => (
              <div key={p.key}>
                <label htmlFor={p.key} className="mb-1 block text-sm text-slate">{p.label}</label>
                <input id={p.key} inputMode="numeric" maxLength={p.length} autoComplete={p.autoComplete} placeholder={p.placeholder} value={values[p.key]} aria-required aria-invalid={!!errors.birth} className={controlClass(!!errors.birth)} onChange={(e) => change(p.key, e.target.value)} />
              </div>
            ))}
          </div>
          <FieldError id="birth" error={errors.birth} />
        </fieldset>
        <Field id="mobile" label="Phone number" required error={errors.mobile} hint="A Pakistani mobile number, for example 0300 1234567.">
          <input id="mobile" type="tel" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" value={values.mobile} aria-required aria-invalid={!!errors.mobile} aria-describedby={describedBy("mobile", errors.mobile, true)} className={controlClass(!!errors.mobile)} onChange={(e) => change("mobile", e.target.value)} />
        </Field>
        <Button type="submit" size="lg" arrow>Register</Button>
        <p className="text-sm text-slate">Preview form: your details stay in this browser tab and are not sent or saved.</p>
      </form>
    </div>
  );
}
