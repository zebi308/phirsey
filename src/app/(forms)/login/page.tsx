import { ProgressArt } from "@/components/illustrations/progress-art";
import { ButtonLink } from "@/components/ui/button";
import { pageMetadata } from "@/lib/metadata";
import { FormShell } from "@/sections/shared/form-shell";

export const metadata = { ...pageMetadata("Business Login", "PhirSay business login opens at launch.", "/login"), robots: { index: false } };

export default function LoginPage() {
  return (
    <FormShell title="Good to see you, phir say." text="This is where businesses will manage their loyalty programme."
      art={<div aria-hidden className="leaf-xl -mb-24 -mr-24 bg-burgundy p-10 pb-0 [@media(max-height:700px)]:hidden"><ProgressArt kind="pizza" filled={6} total={8} className="w-full max-w-[21rem]" /></div>}>
      <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Business login opens at launch</h1>
      <p className="lead mt-4 text-slate">Merchant accounts aren’t live yet, but you can register your business now to see what we’ll ask. Collecting stamps? You don’t need to log in. Your card lives in your phone’s wallet.</p>
      <div className="mt-8 flex flex-wrap gap-3"><ButtonLink href="/register" arrow>Register Your Business</ButtonLink><ButtonLink href="/how-it-works" variant="outline">How It Works</ButtonLink></div>
    </FormShell>
  );
}
