import Link from "next/link";
import { ActionForm, TextField, ToastProvider } from "@/components/app/feedback";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { pageMetadata } from "@/lib/metadata";
import { FormShell } from "@/sections/shared/form-shell";
import { requestReset } from "../login/actions";

export const metadata = { ...pageMetadata("Reset your password", "Get a link to choose a new PhirSay password.", "/forgot-password"), robots: { index: false } };

export default function ForgotPage() {
  return (
    <FormShell title="It happens to all of us." text="We’ll email you a link to choose a new password."
      art={<div aria-hidden className="leaf-xl -mb-24 -mr-24 bg-burgundy p-10 pb-0 [@media(max-height:700px)]:hidden"><ProgressArt kind="coffee" filled={2} total={5} className="w-full max-w-[21rem]" /></div>}>
      <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Reset your password</h1>
      <ToastProvider>
        <ActionForm action={requestReset} submit="Email me a link" submitting="Sending" className="mt-8" footer={<Link href="/login" className="inline-flex min-h-11 items-center px-2 font-bold text-burgundy underline underline-offset-4">Back to login</Link>}>
          <TextField name="email" label="Email" type="email" autoComplete="email" inputMode="email" />
        </ActionForm>
      </ToastProvider>
    </FormShell>
  );
}
