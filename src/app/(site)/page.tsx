import type { Metadata } from "next";
import { faqs } from "@/data/faqs";
import { BusinessSection } from "@/sections/home/business";
import { Collect } from "@/sections/home/collect";
import { CustomerBenefits } from "@/sections/home/customer-benefits";
import { Hero } from "@/sections/home/hero";
import { PaperProblem } from "@/sections/home/paper-problem";
import { QuickStart } from "@/sections/home/quick-start";
import { Discover } from "@/sections/shared/discover";
import { DualCta } from "@/sections/shared/dual-cta";
import { FaqSection } from "@/sections/shared/faq";
import { PricingPlans } from "@/sections/shared/pricing";
import { Verification } from "@/sections/shared/verification";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return (
    <>
      <Hero />
      <QuickStart />
      <PaperProblem />
      <Collect />
      <CustomerBenefits />
      <Discover />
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
