import Link from "next/link";
import { JoinForm } from "@/components/forms/join-form";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { pageMetadata } from "@/lib/metadata";
import { FormShell } from "@/sections/shared/form-shell";

export const metadata = pageMetadata("Join PhirSay", "One free account for all your favourite places.", "/join");

export default function JoinPage() {
  return (
    <FormShell title="Your favourite places are waiting." text="One account for every participating café, restaurant, bakery and shop."
      art={<div aria-hidden className="leaf-xl -mb-24 -mr-24 bg-burgundy px-10 pt-6 [@media(max-height:700px)]:hidden"><ProgressArt kind="coffee" filled={4} total={5} className="w-full max-w-[21rem]" /></div>}>
      <JoinForm />
      <p className="mt-8 border-t border-silver-200 pt-6 text-slate">Run a business? <Link href="/register" className="font-bold text-burgundy underline underline-offset-4">Register it here</Link></p>
    </FormShell>
  );
}
