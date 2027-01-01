import Link from "next/link";
import { ActionForm, TextField, ToastProvider } from "@/components/app/feedback";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { pageMetadata } from "@/lib/metadata";
import { FormShell } from "@/sections/shared/form-shell";
import { signIn } from "./actions";

export const metadata = { ...pageMetadata("Business Login", "Log in to manage your PhirSay loyalty programme.", "/login"), robots: { index: false } };

const problems: Record<string, string> = {
  "no-business": "This login isn’t linked to a business any more. Ask the owner, or register your own business.",
  link: "That link has expired or was already used. Ask for a new one below.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; problem?: string }> }) {
  const { next, problem } = await searchParams;
  return (
    <FormShell title="Good to see you, phir say." text="Your cards, customers and rewards, all in one place."
      art={<div aria-hidden className="leaf-xl -mb-24 -mr-24 bg-burgundy p-10 pb-0 [@media(max-height:700px)]:hidden"><ProgressArt kind="pizza" filled={6} total={8} className="w-full max-w-[21rem]" /></div>}>
      <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Business login</h1>
      <p className="lead mt-4 text-slate">Log in with the email you registered your business with.</p>
      {problem && problems[problem] && <p role="alert" className="leaf-sm mt-6 bg-burgundy-50 p-4 font-medium text-burgundy-dark">{problems[problem]}</p>}
      <ToastProvider>
        <ActionForm action={signIn} submit="Log in" submitting="Logging in" className="mt-8" footer={<Link href="/forgot-password" className="inline-flex min-h-11 items-center px-2 font-bold text-burgundy underline underline-offset-4">Forgot password?</Link>}>
          <TextField name="email" label="Email" type="email" autoComplete="email" inputMode="email" />
          <TextField name="password" label="Password" type="password" autoComplete="current-password" />
          <input type="hidden" name="next" value={next ?? ""} />
        </ActionForm>
      </ToastProvider>
      <div className="mt-8 grid gap-1 border-t border-silver-200 pt-6 text-slate">
        <p>New to PhirSay? <Link href="/register" className="font-bold text-burgundy underline underline-offset-4">Register your business</Link></p>
        <p>Collecting stamps? <Link href="/join" className="font-bold text-burgundy underline underline-offset-4">Open your cards</Link></p>
      </div>
    </FormShell>
  );
}
