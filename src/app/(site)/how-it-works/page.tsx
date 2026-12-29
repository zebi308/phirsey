import { customerFaqs } from "@/data/faqs";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { WeekPlanner } from "@/components/product/week-planner";
import { ButtonLink } from "@/components/ui/button";
import { cta } from "@/data/navigation";
import { pageMetadata } from "@/lib/metadata";
import { Journey } from "@/sections/how/journey";
import { DualCta } from "@/sections/shared/dual-cta";
import { FaqSection } from "@/sections/shared/faq";
import { PageHero } from "@/sections/shared/page-hero";
import { Verification } from "@/sections/shared/verification";

export const metadata = pageMetadata("How It Works", "Scan the café’s QR code, register once, add your loyalty card to Apple Wallet or Google Wallet and collect rewards. No app to download.", "/how-it-works");

export default function HowItWorksPage() {
  return (
    <>
      <PageHero title="From first visit to free coffee" lead="Scan, register once, add your card to your wallet and start collecting. All you need is your phone camera."
        actions={<><ButtonLink href={cta.join.href} variant="light" size="lg" arrow>{cta.join.label}</ButtonLink><ButtonLink href="#daily-rule" variant="outline-dark" size="lg">Try the daily rule</ButtonLink></>}
        aside={
          <div className="relative -mb-20 flex justify-center lg:-mb-28">
            <div aria-hidden className="leaf-xl absolute inset-x-0 bottom-0 top-14 bg-burgundy" />
            <ProgressArt kind="coffee" filled={5} total={5} className="relative w-full max-w-[24rem] pb-8" />
          </div>
        } />
      <div className="pt-0 lg:pt-6"><Journey /></div>
      <section id="daily-rule" className="section-y bg-burgundy text-white">
        <div className="shell grid items-center gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          <div>
            <h2 className="h-section max-w-[12ch]">One stamp per place, per day</h2>
            <p className="lead mt-5 max-w-[40ch] text-white/90">You can’t earn two stamps at the same café on the same day. You can earn one at each of two different cafés. Tap the week to test it.</p>
          </div>
          <div className="text-ink"><WeekPlanner /></div>
        </div>
      </section>
      <Verification />
      <FaqSection items={customerFaqs} title="Good to know" />
      <DualCta />
    </>
  );
}
