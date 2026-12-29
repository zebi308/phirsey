import { Bell, Clock, CreditCard, Gift, History, MapPin, Stamp, Target } from "lucide-react";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { HomeScreen } from "@/components/product/app-screens";
import { LoyaltyCard } from "@/components/product/loyalty-card";
import { PhoneFrame } from "@/components/product/phone-frame";
import { RewardsWallet } from "@/components/product/rewards-wallet";
import { ButtonLink } from "@/components/ui/button";
import { DemoNote } from "@/components/ui/demo-note";
import { IconTile } from "@/components/ui/icon-tile";
import { bakery, coffeeHouse, pizzaRestaurant } from "@/data/businesses";
import { cta } from "@/data/navigation";
import { pageMetadata } from "@/lib/metadata";
import { Discover } from "@/sections/shared/discover";
import { DualCta } from "@/sections/shared/dual-cta";
import { PageHero } from "@/sections/shared/page-hero";

export const metadata = pageMetadata("For Customers", "One free account for every loyalty card. Collect stamps, track progress and redeem rewards at your favourite local places.", "/for-customers");

const activity = [
  { icon: Stamp, text: "Stamp 4 added at Coffee House", when: "Today, 9:41" },
  { icon: Gift, text: "Bakery reward unlocked", when: "3 days ago" },
  { icon: Stamp, text: "Stamp 5 added at Pizza Restaurant", when: "Last Saturday" },
  { icon: History, text: "Free coffee redeemed", when: "28 May" },
];

export default function ForCustomersPage() {
  return (
    <>
      <PageHero title="All your loyalty cards. One account." lead="Register once and carry every programme with you. See your stamps, unlock rewards and find new places worth going back to."
        actions={<><ButtonLink href={cta.join.href} variant="light" size="lg" arrow>{cta.join.label}</ButtonLink><ButtonLink href="#wallet" variant="outline-dark" size="lg">See the rewards wallet</ButtonLink></>}
        aside={
          <div className="relative -mb-44 flex justify-center lg:-mb-60">
            <div aria-hidden className="leaf-xl absolute inset-x-0 bottom-0 top-16 bg-burgundy" />
            <PhoneFrame label="Customer dashboard preview" className="relative"><HomeScreen /></PhoneFrame>
          </div>
        } />

      <section className="section-y">
        <div className="shell">
          <h2 className="h-section reveal max-w-[17ch]">Five visits to Coffee House. The coffee’s on them.</h2>
          <p className="lead mt-5 max-w-[56ch] text-slate">A coffee shop offers one free coffee after five eligible visits. Each verified visit fills the cup a little more.</p>
          <ol className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {[1, 2, 3, 4, 5].map((n) => (
              <li key={n} className={n === 5 ? "leaf-lg col-span-2 flex flex-col items-center bg-ink p-5 pb-6 text-white sm:col-span-2 lg:col-span-1" : "leaf-lg flex flex-col items-center bg-burgundy p-5 pb-6 text-white"}>
                <ProgressArt kind="coffee" filled={n} total={5} className="w-full max-w-36" />
                <p className="mt-3 font-display text-3xl font-extrabold tabular-nums tracking-tight">{n}/5</p>
                <p className="mt-1 text-center text-[0.9375rem] font-medium">{n === 5 ? "Free coffee unlocked" : `${5 - n} to go`}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-y bg-silver-50">
        <div className="shell">
          <div className="reveal max-w-3xl">
            <h2 className="h-section">Your dashboard knows where you stand</h2>
            <p className="lead mt-5 text-slate">Everything about your loyalty, without digging through your wallet.</p>
          </div>
          <div className="mt-12 grid gap-5 lg:grid-cols-6">
            <div className="leaf-lg bg-white p-7 shadow-card lg:col-span-4">
              <div className="flex items-center gap-4"><IconTile icon={CreditCard} /><h3 className="h-card">Every loyalty card in view</h3></div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <LoyaltyCard programme={pizzaRestaurant} filled={5} className="min-h-48" /><LoyaltyCard programme={bakery} filled={2} className="min-h-48" />
              </div>
            </div>
            <div className="leaf-lg flex flex-col bg-burgundy p-7 text-white lg:col-span-2">
              <div className="flex items-center gap-4"><IconTile icon={Target} className="!bg-white" /><h3 className="h-card">Close to unlocking</h3></div>
              <ProgressArt kind="coffee" filled={4} total={coffeeHouse.stamps} className="mx-auto my-auto w-40 py-4" />
              <p className="text-lg font-bold">One more visit to Coffee House for a free coffee.</p>
            </div>
            <div className="leaf-lg bg-white p-7 shadow-card lg:col-span-3">
              <div className="flex items-center gap-4"><IconTile icon={Clock} /><h3 className="h-card">Activity and history</h3></div>
              <ul className="mt-5 divide-y divide-silver-200">
                {activity.map((a) => <li key={a.text} className="flex items-center gap-3 py-3"><a.icon aria-hidden className="size-4.5 shrink-0 text-burgundy" /><span className="flex-1 font-medium">{a.text}</span><span className="shrink-0 text-sm text-slate">{a.when}</span></li>)}
              </ul>
            </div>
            <div className="grid gap-5 lg:col-span-3">
              <div className="leaf-lg bg-ink p-7 text-white">
                <div className="flex items-center gap-4"><IconTile icon={Bell} dark /><h3 className="h-card">Helpful notifications</h3></div>
                <p className="leaf-sm mt-5 bg-white/10 p-4"><strong className="block">Your free coffee is ready</strong><span className="text-silver">Show it at Coffee House on your next visit.</span></p>
              </div>
              <div className="leaf-lg bg-white p-7 shadow-card">
                <div className="flex items-center gap-4"><IconTile icon={MapPin} /><h3 className="h-card">Recently visited</h3></div>
                <p className="mt-4 text-[1.0625rem] text-slate">Coffee House today, Bakery three days ago, Pizza Restaurant last Saturday.</p>
              </div>
            </div>
          </div>
          <DemoNote className="mt-5">Sample account shown to illustrate the customer dashboard.</DemoNote>
        </div>
      </section>

      <section id="wallet" className="section-y bg-ink text-white">
        <div className="shell grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h2 className="h-section max-w-[14ch]">A wallet that only holds good news</h2>
            <p className="lead mt-5 max-w-[48ch] text-silver">Open a reward, show it at the counter, and let staff verify it. Try the full flow in the preview.</p>
            <dl className="mt-10 grid gap-6">
              {[["Unlocked", "Ready to use, with a description and the business that offers it."], ["Redeemed", "Your redemption history, with dates."], ["Expired", "Where a business sets an end date, you can see what has passed."]].map(([t, d]) => (
                <div key={t} className="border-t border-white/15 pt-5 sm:grid sm:grid-cols-[9rem_1fr]"><dt className="font-display text-xl font-bold">{t}</dt><dd className="mt-1 text-silver sm:mt-0">{d}</dd></div>
              ))}
            </dl>
          </div>
          <div className="flex justify-center"><RewardsWallet /></div>
        </div>
      </section>

      <Discover search title="Find your next regular place" lead="Search the sample listings to see how you’d discover participating businesses and what each one offers." />

      <section className="pb-[clamp(4.5rem,9vw,8.5rem)]">
        <div className="shell">
          <div className="leaf-xl grid gap-8 bg-burgundy-50 p-8 sm:p-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
            <h2 className="h-section max-w-[13ch]">Join many. Keep each one separate.</h2>
            <p className="lead self-center text-slate">Use the same account at every participating business. Stamps and rewards stay with the business where you earned them, so your coffee stamps count for coffee and your pizza stamps count for pizza. They can’t be transferred or combined.</p>
          </div>
        </div>
      </section>
      <DualCta />
    </>
  );
}
