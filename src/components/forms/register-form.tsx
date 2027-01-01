"use client";

import clsx from "clsx";
import { ChevronDown, CircleCheck, LoaderCircle, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { annualPerMonth, formatPkr, trialCta, type Billing, type Plan } from "@/data/pricing";
import { branchOptions, businessTypeOptions, dialCodes } from "@/data/registration";
import { emptyRegistration, toPayload, validateRegistration, type RegistrationErrors, type RegistrationPayload, type RegistrationValues } from "@/lib/registration";
import { registerBusiness } from "@/app/(forms)/register/actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, FieldError, Select, controlClass, describedBy } from "@/components/ui/fields";

const order: (keyof RegistrationValues)[] = ["contactName", "email", "businessName", "phone", "password", "consent"];

export function RegisterForm({ plan, billing, idea }: { plan?: Plan; billing: Billing; idea?: string }) {
  const [values, setValues] = useState<RegistrationValues>({ ...emptyRegistration, note: idea ? `Programme idea: ${idea}` : "" });
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [noteOpen, setNoteOpen] = useState(Boolean(idea));
  const [state, setState] = useState<"idle" | "submitting">("idle");
  const [problem, setProblem] = useState("");
  const [result, setResult] = useState<RegistrationPayload | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => { if (result) { heading.current?.focus(); window.scrollTo({ top: 0 }); } }, [result]);

  const set = <K extends keyof RegistrationValues>(key: K, value: RegistrationValues[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    // Once a field shows an error, re-check it as the person types.
    const errorKey = key === "phoneCountry" ? "phone" : key;
    if (errors[errorKey]) setErrors({ ...errors, [errorKey]: validateRegistration(next)[errorKey] });
  };
  const check = (key: keyof RegistrationValues) => {
    if (values[key]) setErrors({ ...errors, [key]: validateRegistration(values)[key] });
  };
  const text = (key: "contactName" | "email" | "businessName" | "phone" | "password") => ({
    id: key, name: key, value: values[key], "aria-required": true, "aria-invalid": Boolean(errors[key]),
    onBlur: () => check(key),
  });

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (state === "submitting") return;
    const found = validateRegistration(values);
    setErrors(found);
    const first = order.find((key) => found[key]);
    if (first) { document.getElementById(first)?.focus(); return; }
    setState("submitting");
    setProblem("");
    const payload = toPayload(values, plan?.id ?? null, billing);
    try {
      const sent = await registerBusiness({ ...payload, password: values.password });
      if (sent.ok) setResult(payload);
      else if (sent.fields) { setErrors(sent.fields); document.getElementById(Object.keys(sent.fields)[0]!)?.focus(); }
      else setProblem(sent.error);
    } catch {
      setProblem("We couldn’t send your request. Your details are still here, so check your connection and try again.");
    }
    setState("idle");
  }

  if (result) {
    const p = result;
    const rows: [string, string | null | undefined][] = [
      ["Name", p.contactName], ["Work email", p.email], ["Business", p.businessName],
      ["Branches", branchOptions.find((o) => o.value === p.branches)?.label], ["Phone / WhatsApp", p.phone],
      ["Business type", businessTypeOptions.find((o) => o.value === p.businessType)?.label],
      ["Plan", plan && `${plan.name}, billed ${billing === "annual" ? "annually" : "monthly"}`], ["Note", p.note],
    ];
    return (
      <div>
        <span className="leaf-dot grid size-14 place-items-center bg-burgundy text-white"><CircleCheck aria-hidden className="size-7" /></span>
        <h1 ref={heading} tabIndex={-1} className="mt-6 font-display text-4xl font-extrabold leading-tight tracking-tight focus:outline-none sm:text-5xl">Request received</h1>
        <p className="lead mt-4 text-slate">
          Your account is ready. We review every business before its 14-day trial begins, and you can set up your card while you wait.
        </p>
        <dl className="mt-8 divide-y divide-silver-200 border-y border-silver-200">
          {rows.filter(([, v]) => v).map(([label, value]) => (
            <div key={label} className="grid gap-1 py-3.5 sm:grid-cols-[11rem_1fr]"><dt className="text-slate">{label}</dt><dd className="break-words font-bold">{value}</dd></div>
          ))}
        </dl>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/dashboard" arrow>Open your dashboard</ButtonLink>
          <ButtonLink href="/" variant="outline">Back to homepage</ButtonLink>
        </div>
      </div>
    );
  }

  const busy = state === "submitting";
  return (
    <div>
      <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Register your business</h1>
      <p className="lead mt-4 text-slate">Tell us about your business to request a 14-day free trial. No credit card required.</p>
      {plan && (
        <div className="leaf-sm mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 bg-burgundy-50 px-5 py-4 ring-1 ring-inset ring-burgundy-100">
          <p><strong>{plan.name}</strong>, {formatPkr(billing === "annual" ? annualPerMonth(plan) : plan.monthly)} / month{billing === "annual" && `, ${formatPkr(plan.annualTotal)} billed annually`}</p>
          <Link href="/pricing" className="inline-flex min-h-10 items-center font-bold text-burgundy underline underline-offset-4">Change plan</Link>
        </div>
      )}
      <form noValidate onSubmit={onSubmit} className="mt-8 grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <Field id="contactName" label="Your name" required error={errors.contactName}>
          <input {...text("contactName")} type="text" autoComplete="name" placeholder="Your full name" aria-describedby={describedBy("contactName", errors.contactName)} className={controlClass(!!errors.contactName)} onChange={(e) => set("contactName", e.target.value)} />
        </Field>
        <Field id="email" label="Work email" required error={errors.email}>
          <input {...text("email")} type="email" autoComplete="email" inputMode="email" placeholder="name@business.com" aria-describedby={describedBy("email", errors.email)} className={controlClass(!!errors.email)} onChange={(e) => set("email", e.target.value)} />
        </Field>
        <Field id="businessName" label="Business name" required error={errors.businessName}>
          <input {...text("businessName")} type="text" autoComplete="organization" placeholder="Your business name" aria-describedby={describedBy("businessName", errors.businessName)} className={controlClass(!!errors.businessName)} onChange={(e) => set("businessName", e.target.value)} />
        </Field>
        <Field id="branches" label="Branches / outlets">
          <Select id="branches" name="branches" value={values.branches} onChange={(e) => set("branches", e.target.value)}>
            {branchOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
        </Field>
        <Field id="phone" label="Phone / WhatsApp" required error={errors.phone} hint="You can also paste a full number starting with +.">
          <div className="grid grid-cols-[7rem_1fr] gap-2">
            <div className="relative">
              <select aria-label="Country calling code" value={values.phoneCountry} onChange={(e) => set("phoneCountry", e.target.value)} className={clsx(controlClass(), "absolute inset-0 h-full appearance-none text-transparent [&>option]:text-ink")}>
                {dialCodes.map((c) => <option key={c.id} value={c.id}>{c.label} ({c.dial})</option>)}
              </select>
              <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-between px-3"><span><strong>{values.phoneCountry}</strong> {dialCodes.find((c) => c.id === values.phoneCountry)?.dial}</span><ChevronDown className="size-4 text-slate" /></span>
            </div>
            <input {...text("phone")} type="tel" autoComplete="tel" inputMode="tel" placeholder="300 1234567" aria-describedby={describedBy("phone", errors.phone, true)} className={controlClass(!!errors.phone)} onChange={(e) => set("phone", e.target.value)} />
          </div>
        </Field>
        <Field id="businessType" label="Business type" optional>
          <Select id="businessType" name="businessType" value={values.businessType} onChange={(e) => set("businessType", e.target.value)}>
            <option value="">Select a category</option>
            {businessTypeOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
        </Field>
        <Field id="password" label="Choose a password" required error={errors.password} hint="At least 8 characters. You’ll log in with your email and this password." className="sm:col-span-2">
          <input {...text("password")} type="password" autoComplete="new-password" aria-describedby={describedBy("password", errors.password, true)} className={controlClass(!!errors.password)} onChange={(e) => set("password", e.target.value)} />
        </Field>
        <div className="border-t border-silver-200 pt-2 sm:col-span-2">
          <button type="button" aria-expanded={noteOpen} aria-controls="note-panel" onClick={() => setNoteOpen(!noteOpen)} className="flex min-h-12 w-full items-center justify-between text-left font-bold">
            <span>Add a note <span className="font-normal text-slate">(optional)</span></span><ChevronDown aria-hidden className={clsx("size-5 transition-transform", noteOpen && "rotate-180")} />
          </button>
          <div id="note-panel" hidden={!noteOpen}>
            <Field id="note" label="What would you like to run?" className="pt-3">
              <textarea id="note" name="note" rows={4} maxLength={1000} value={values.note} onChange={(e) => set("note", e.target.value)} placeholder="For example, a coffee stamp card or rewards across several branches." className={clsx(controlClass(), "py-3")} />
            </Field>
          </div>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="consent" className="flex items-start gap-3 leading-relaxed">
            <input id="consent" type="checkbox" checked={values.consent} aria-required aria-invalid={!!errors.consent} aria-describedby={describedBy("consent", errors.consent)} onChange={(e) => set("consent", e.target.checked)} className="mt-0.5 size-5.5 shrink-0 accent-burgundy" />
            <span>I agree to be contacted about this request and have read the <Link href="/privacy" target="_blank" className="font-bold underline underline-offset-4">Privacy Policy<span className="sr-only"> (opens in a new tab)</span></Link>.</span>
          </label>
          <FieldError id="consent" error={errors.consent} />
        </div>
        {problem && (
          <p role="alert" className="leaf-sm flex gap-3 bg-burgundy-50 p-4 font-medium text-burgundy-dark sm:col-span-2"><TriangleAlert aria-hidden className="size-5 shrink-0" />{problem}</p>
        )}
        <div className="sm:col-span-2">
          <Button type="submit" size="lg" disabled={busy} arrow={!busy} className="w-full">{busy ? <><LoaderCircle aria-hidden className="size-5 animate-spin" />Creating your account</> : trialCta}</Button>
          <p className="mt-4 text-sm text-slate">Your 14-day trial starts when we approve your business, not before.</p>
        </div>
      </form>
    </div>
  );
}
