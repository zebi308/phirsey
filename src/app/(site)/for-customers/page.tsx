import { Bell, CreditCard, Gift, QrCode, Target } from "lucide-react";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { QrStand } from "@/components/illustrations/qr-stand";
import { WalletScreen } from "@/components/product/journey-screens";
import { LoyaltyCard } from "@/components/product/loyalty-card";
import { PhoneFrame } from "@/components/product/phone-frame";
import { WalletDemo } from "@/components/product/wallet-demo";
import { ButtonLink } from "@/components/ui/button";
import { DemoNote } from "@/components/ui/demo-note";
import { IconTile } from "@/components/ui/icon-tile";
import { bakery, coffeeHouse, pizzaRestaurant } from "@/data/businesses";
import { cta } from "@/data/navigation";
import { pageMetadata } from "@/lib/metadata";
import { Discover } from "@/sections/shared/discover";
import { DualCta } from "@/sections/shared/dual-cta";
import { PageHero } from "@/sections/shared/page-hero";

export const metadata = pageMetadata("For Customers", "Scan, register once and add your loyalty card to Apple Wallet or Google Wallet. Collect stamps and rewards at your favourite local places, with no app to download.", "/for-customers");

export default function ForCustomersPage() {
  return (
    <>
      <PageHero title="A loyalty card that lives in your phone" lead="Register on your first visit and your loyalty card goes straight into Apple Wallet or Google Wallet. There’s no app to download."
        actions={<><ButtonLink href={cta.join.href} variant="light" size="lg" arrow>{cta.join.label}</ButtonLink><ButtonLink href="#wallet" variant="outline-dark" size="lg">Open the wallet preview</ButtonLink></>}
        aside={
          <div className="relative -mb-44 flex justify-center lg:-mb-60">
            <div aria-hidden className="leaf-xl absolute inset-x-0 bottom-0 top-16 bg-burgundy" />
            <PhoneFrame label="Loyalty cards in a phone wallet" className="relative"><WalletScreen filled={4} /></PhoneFrame>
          </div>
        } />

      <section className="section-y">
        <div className="shell">
          <h2 className="h-section reveal max-w-[17ch]">Five visits to Coffee House. The coffee’s on them.</h2>
          <p className="lead mt-5 max-w-[56ch] text-slate">A coffee shop offers one free coffee after five eligible visits. Scan the same QR code on each visit and the cup fills a little more.</p>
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
            <h2 className="h-section">Your card shows where you stand</h2>
            <p className="lead mt-5 text-slate">Open it in your phone’s wallet to see your stamps, your progress and any reward that’s ready.</p>
          </div>
          <div className="mt-12 grid gap-5 lg:grid-cols-6">
            <div className="leaf-lg bg-white p-7 shadow-card lg:col-span-4">
              <div className="flex items-center gap-4"><IconTile icon={CreditCard} /><h3 className="h-card">A card for every place you love</h3></div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <LoyaltyCard programme={pizzaRestaurant} filled={5} className="min-h-48" /><LoyaltyCard programme={bakery} filled={2} className="min-h-48" />
              </div>
            </div>
            <div className="leaf-lg flex flex-col bg-burgundy p-7 text-white lg:col-span-2">
              <div className="flex items-center gap-4"><IconTile icon={Target} className="!bg-white" /><h3 className="h-card">Close to unlocking</h3></div>
              <ProgressArt kind="coffee" filled={4} total={coffeeHouse.stamps} className="mx-auto my-auto w-40 py-4" />
              <p className="text-lg font-bold">One more visit to Coffee House for a free coffee.</p>
            </div>
            <div className="leaf-lg flex items-center justify-between gap-6 overflow-clip bg-silver-200 p-7 lg:col-span-3">
              <div><IconTile icon={QrCode} /><h3 className="h-card mt-4">One code, every visit</h3><p className="mt-2 text-[1.0625rem] leading-relaxed text-slate">Scan the same QR code, verify your identity and your stamp is added to the card.</p></div>
              <QrStand className="-mb-16 hidden shrink-0 self-start min-[480px]:flex" />
            </div>
            <div className="grid gap-5 lg:col-span-3">
              <div className="leaf-lg bg-ink p-7 text-white">
                <div className="flex items-center gap-4"><IconTile icon={Bell} dark /><h3 className="h-card">Updates on your lock screen</h3></div>
                <p className="leaf-sm mt-5 bg-white/10 p-4"><strong className="block">Your free coffee is ready</strong><span className="text-silver">Show your card at Coffee House on your next visit.</span></p>
              </div>
              <div className="leaf-lg bg-white p-7 shadow-card">
                <div className="flex items-center gap-4"><IconTile icon={Gift} /><h3 className="h-card">Rewards ready to use</h3></div>
                <p className="mt-4 text-[1.0625rem] text-slate">A full card shows your reward and a code for staff to check.</p>
              </div>
            </div>
          </div>
          <DemoNote className="mt-5">Sample cards and customer details for illustration.</DemoNote>
        </div>
      </section>

      <section id="wallet" className="section-y bg-ink text-white">
        <div className="shell grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h2 className="h-section max-w-[14ch]">Already on your phone</h2>
            <p className="lead mt-5 max-w-[48ch] text-silver">Your loyalty cards sit next to your other passes. Tap one in the preview, then try redeeming the free coffee.</p>
            <dl className="mt-10 grid gap-6">
              {[["On iPhone", "Your card is added to Apple Wallet."], ["On Android", "Your card is added to Google Wallet."], ["At the counter", "When a reward is ready, open the card and let staff verify it."]].map(([t, d]) => (
                <div key={t} className="border-t border-white/15 pt-5 sm:grid sm:grid-cols-[11rem_1fr]"><dt className="font-display text-xl font-bold">{t}</dt><dd className="mt-1 text-silver sm:mt-0">{d}</dd></div>
              ))}
            </dl>
          </div>
          <div className="flex justify-center"><WalletDemo /></div>
        </div>
      </section>

      <Discover search title="Find your next regular place" lead="Search the sample listings to see what each business offers. Then visit and scan its QR code to get a card." />

      <section className="pb-[clamp(4.5rem,9vw,8.5rem)]">
        <div className="shell">
          <div className="leaf-xl grid gap-8 bg-burgundy-50 p-8 sm:p-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
            <h2 className="h-section max-w-[13ch]">Register once. Keep a card for each place.</h2>
            <p className="lead self-center text-slate">When you visit somewhere new, scan its QR code to get that business’s card. Stamps and rewards stay with the business where you earned them, so your coffee stamps count for coffee and your pizza stamps count for pizza. They can’t be transferred or combined.</p>
          </div>
        </div>
      </section>
      <DualCta />
    </>
  );
}
