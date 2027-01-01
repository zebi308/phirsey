import { redirect } from "next/navigation";
import { ActionForm, TextField, ToastProvider } from "@/components/app/feedback";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { pageMetadata } from "@/lib/metadata";
import { getUser } from "@/lib/server/auth";
import { FormShell } from "@/sections/shared/form-shell";
import { setPassword } from "../login/actions";

export const metadata = { ...pageMetadata("Choose a new password", "Choose a new PhirSay password.", "/reset-password"), robots: { index: false } };

export default async function ResetPage() {
  const user = await getUser();
  if (!user) redirect("/login?problem=link");
  return (
    <FormShell title="Welcome back, phir say." text="One new password and you’re in."
      art={<div aria-hidden className="leaf-xl -mb-24 -mr-24 bg-burgundy p-10 pb-0 [@media(max-height:700px)]:hidden"><ProgressArt kind="bakery" filled={4} total={6} className="w-full max-w-[21rem]" /></div>}>
      <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Choose a new password</h1>
      <ToastProvider>
        <ActionForm action={setPassword} submit="Save and continue" className="mt-8">
          <input type="email" autoComplete="username" value={user.email ?? ""} readOnly hidden />
          <TextField name="password" label="New password" type="password" autoComplete="new-password" hint="At least 8 characters." />
        </ActionForm>
      </ToastProvider>
    </FormShell>
  );
}
