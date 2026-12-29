import type { Metadata } from "next";
import { faqs } from "@/data/faqs";
import { BusinessSection } from "@/sections/home/business";
import { Collect } from "@/sections/home/collect";
import { CustomerBenefits } from "@/sections/home/customer-benefits";
import { Hero } from "@/sections/home/hero";
import { PaperProblem } from "@/sections/home/paper-problem";
import { ScrollStory } from "@/sections/home/scroll-story";
import { CardRail } from "@/sections/home/card-rail";
import { PhirAana } from "@/sections/home/phir-aana";
import { DualCta } from "@/sections/shared/dual-cta";
import { FaqSection } from "@/sections/shared/faq";
import { PricingPlans } from "@/sections/shared/pricing";
import { Verification } from "@/sections/shared/verification";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return (
    <>
      <Hero />
      <ScrollStory />
      <PaperProblem />
      <Collect />
      <CustomerBenefits />
      <CardRail />
      <PhirAana />
      <BusinessSection />
      <Verification />
      <section id="pricing" className="section-y !pb-0">
        <div className="shell">
          <div className="reveal mb-10">
            <h2 className="h-section max-w-[16ch]">Simple plans for growing regulars</h2>
            <p className="lead mt-5 max-w-[52ch] text-slate">Try PhirSay free for 14 days, then pick the plan that fits your business.</p>
          </div>
          <PricingPlans />
        </div>
      </section>
      <FaqSection items={faqs} lead="The essentials for customers and businesses." />
      <DualCta />
    </>
  );
}
