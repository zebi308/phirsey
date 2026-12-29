"use client";

import { useState, type FormEvent } from "react";
import { parsePhone, validateName } from "@/lib/validation";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, controlClass, describedBy } from "@/components/ui/fields";

type Errors = { name?: string; mobile?: string };

export function JoinForm() {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);

  const validate = (n: string, m: string): Errors => {
    const phone = parsePhone(m);
    return { name: validateName(n), mobile: phone.ok ? undefined : phone.error };
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate(name, mobile);
    setErrors(found);
    if (found.name) document.getElementById("name")?.focus();
    else if (found.mobile) document.getElementById("mobile")?.focus();
    else setDone(true);
  };

  if (done) {
    return (
      <div role="status">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Looks good, {name.trim().split(/\s+/)[0]}</h1>
        <p className="lead mt-4 text-slate"><strong className="text-ink">Customer sign-up isn’t open yet, so nothing was sent or saved.</strong> At launch, this is where you’d receive a code to verify your mobile number.</p>
        <div className="mt-8 flex flex-wrap gap-3"><ButtonLink href="/how-it-works" arrow>See how it works</ButtonLink><Button variant="outline" onClick={() => setDone(false)}>Edit details</Button></div>
      </div>
    );
  }
  return (
    <div>
      <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Join PhirSay</h1>
      <p className="lead mt-4 text-slate">Free for customers. All it takes is your name and mobile number.</p>
      <form noValidate onSubmit={submit} className="mt-8 grid gap-6">
        <Field id="name" label="Your name" required error={errors.name}>
          <input id="name" autoComplete="name" placeholder="Your full name" value={name} aria-required aria-invalid={!!errors.name} aria-describedby={describedBy("name", errors.name)} className={controlClass(!!errors.name)} onChange={(e) => { setName(e.target.value); if (errors.name) setErrors({ ...errors, name: validate(e.target.value, mobile).name }); }} />
        </Field>
        <Field id="mobile" label="Mobile number" required error={errors.mobile} hint="A Pakistani number, for example 0300 1234567.">
          <input id="mobile" type="tel" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" value={mobile} aria-required aria-invalid={!!errors.mobile} aria-describedby={describedBy("mobile", errors.mobile, true)} className={controlClass(!!errors.mobile)} onChange={(e) => { setMobile(e.target.value); if (errors.mobile) setErrors({ ...errors, mobile: validate(name, e.target.value).mobile }); }} />
        </Field>
        <Button type="submit" size="lg" arrow>Join PhirSay</Button>
        <p className="text-sm text-slate">Preview form: no account is created and no code is sent.</p>
      </form>
    </div>
  );
}
