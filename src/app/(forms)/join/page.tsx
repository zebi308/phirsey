import { ArrowRight, Gift } from "lucide-react";
import Link from "next/link";
import { customerSignOut, openMyCards, updateProfile } from "@/app/c/actions";
import { ActionForm, TextField, ToastProvider } from "@/components/app/feedback";
import { Empty } from "@/components/app/parts";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { CategoryIcon } from "@/components/product/category-icon";
import { categories, type CategoryId } from "@/data/businesses";
import { firstName, localDay, showPhone } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { getCustomer } from "@/lib/server/customer";
import { isConfigured, serverDb } from "@/lib/server/db";
import { readyRewards } from "@/lib/server/pass";
import { FormShell } from "@/sections/shared/form-shell";

export const metadata = pageMetadata("Get Your Loyalty Card", "Open your PhirSay cards with your mobile number, or find a place to start collecting rewards. No app to download.", "/join");

async function places() {
  const now = new Date().toISOString();
  const grace = new Date(Date.now() - 7 * 86400000).toISOString();
  const { data } = await serverDb().from("businesses").select("id, name, slug, category, area, subscriptions!inner(trial_ends_at, period_ends_at), cards!inner(id, status)").eq("status", "active").eq("listed", true).eq("cards.status", "live").order("name").limit(60);
  return (data ?? []).filter(({ subscriptions: s }) => (s?.trial_ends_at ?? "") > now || (s?.period_ends_at ?? "") > grace);
}
async function myCards(customerId: string) {
  const { data } = await serverDb().from("passes").select("id, token, stamps, points, uses, card:cards!inner(name, type, goal, use_limit), business:businesses!inner(name, category), rewards(id, title, status, source, earned_at, expires_at)").eq("customer_id", customerId).order("updated_at", { ascending: false });
  return data ?? [];
}

export default async function JoinPage() {
  const customer = isConfigured ? await getCustomer() : null;
  const [cards, shops] = await Promise.all([customer ? myCards(customer.id) : [], isConfigured ? places() : []]);
  const heading = "font-display text-2xl font-extrabold tracking-tight";
  return (
    <FormShell title="Your favourite places are waiting." text="Scan a shop’s QR code once to join. After that, just show your card."
      art={<div aria-hidden className="leaf-xl -mb-24 -mr-24 bg-burgundy px-10 pt-6 [@media(max-height:700px)]:hidden"><ProgressArt kind="coffee" filled={4} total={5} className="w-full max-w-[21rem]" /></div>}>
      <ToastProvider>
        {customer ? (
          <>
            <h1 className="break-words font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Salam, {firstName(customer.name)}</h1>
            <h2 className={`${heading} mt-8`}>Your cards</h2>
            {cards.length === 0 ? <div className="mt-4"><Empty title="No cards yet" text="Scan the PhirSay QR code at a shop to get your first one." /></div> : (
              <ul className="mt-3 divide-y divide-silver-200 border-y border-silver-200">
                {cards.map((c) => {
                  const ready = readyRewards(c.rewards).length;
                  return <li key={c.id}><Link href={`/card/${c.token}`} className="group flex min-h-20 items-center gap-4 py-3"><span className="leaf-dot grid size-11 shrink-0 place-items-center bg-burgundy text-white"><CategoryIcon category={c.business.category as CategoryId} className="size-5" /></span><span className="min-w-0 flex-1"><span className="block truncate font-display text-lg font-bold">{c.business.name}</span><span className="text-slate">{c.card.name}: {c.card.type === "stamp" ? `${c.stamps} of ${c.card.goal} stamps` : c.card.type === "points" ? `${c.points} points` : `${Math.max(0, c.card.use_limit! - c.uses)} left to use`}</span></span>{ready > 0 && <span className="leaf-xs inline-flex items-center gap-1.5 bg-burgundy px-2.5 py-1 text-xs font-bold text-white"><Gift aria-hidden className="size-3.5" />Reward ready</span>}<ArrowRight aria-hidden className="size-5 shrink-0 transition-transform group-hover:translate-x-1" /></Link></li>;
                })}
              </ul>
            )}
            <details className="mt-6 border-b border-silver-200 pb-4"><summary className="min-h-11 py-2 font-bold">Your details</summary>
              <ActionForm action={updateProfile} submit="Save" className="mt-3">
                <p className="text-slate">Your number is {showPhone(customer.phone)}. Every business whose card you hold can see your name, number and birthday.</p>
                <TextField name="name" label="Full name" defaultValue={customer.name} autoComplete="name" />
                <TextField name="birthday" label="Birthday" optional type="date" max={localDay()} defaultValue={customer.birthday ?? ""} />
                <TextField name="newPin" label="New PIN" optional type="password" inputMode="numeric" maxLength={4} autoComplete="new-password" hint="Leave empty to keep your PIN. Changing it signs out your other phones." className="max-w-40" />
              </ActionForm>
            </details>
            <form action={customerSignOut} className="mt-3"><button className="min-h-11 font-bold text-burgundy underline underline-offset-4">Sign out on this phone</button></form>
          </>
        ) : (
          <>
            <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Your loyalty cards</h1>
            <p className="lead mt-4 text-slate">New here? Scan the PhirSay QR code at any shop that has one. Already joined? Open your cards below.</p>
            <ActionForm action={openMyCards} submit="Open my cards" submitting="Checking" className="mt-7">
              <TextField name="phone" label="Mobile number" type="tel" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" />
              <TextField name="pin" label="Your 4-digit PIN" type="password" inputMode="numeric" maxLength={4} autoComplete="current-password" className="max-w-40 tracking-[0.5em]" hint="Forgotten it? Contact PhirSay and we’ll help you set a new one." />
            </ActionForm>
          </>
        )}
        {shops.length > 0 && (
          <section className="mt-10"><h2 className={heading}>Places to collect</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">{shops.map((s) => <li key={s.id}><Link href={`/b/${s.slug}`} className="leaf-sm flex min-h-20 items-center gap-3 p-4 ring-1 ring-silver-200 hover:ring-ink"><CategoryIcon category={s.category as CategoryId} className="size-6 shrink-0 text-burgundy" /><span className="min-w-0"><span className="block truncate font-bold">{s.name}</span><span className="block truncate text-sm text-slate">{[categories.find((c) => c.id === s.category)?.label, s.area].filter(Boolean).join(", ")}</span></span></Link></li>)}</ul>
          </section>
        )}
      </ToastProvider>
      <p className="mt-10 border-t border-silver-200 pt-6 text-slate">Run a business? <Link href="/register" className="font-bold text-burgundy underline underline-offset-4">Register it here</Link></p>
    </FormShell>
  );
}
