import { ProgressArt } from "@/components/illustrations/progress-art";
import { ButtonLink } from "@/components/ui/button";
import { pageMetadata } from "@/lib/metadata";
import { FormShell } from "@/sections/shared/form-shell";

export const metadata = { ...pageMetadata("Login", "PhirSay login opens at launch.", "/login"), robots: { index: false } };

export default function LoginPage() {
  return (
    <FormShell title="Good to see you, phir say." text="Your stamps and rewards will be right where you left them."
      art={<div aria-hidden className="leaf-xl -mb-24 -mr-24 bg-burgundy p-10 pb-0 [@media(max-height:700px)]:hidden"><ProgressArt kind="pizza" filled={6} total={8} className="w-full max-w-[21rem]" /></div>}>
      <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Login opens at launch</h1>
      <p className="lead mt-4 text-slate">Customer and merchant accounts aren’t live yet. In the meantime, preview how joining works or register your interest as a business.</p>
      <div className="mt-8 flex flex-wrap gap-3"><ButtonLink href="/join" arrow>Join PhirSay</ButtonLink><ButtonLink href="/register" variant="outline">Register Your Business</ButtonLink></div>
    </FormShell>
  );
}
