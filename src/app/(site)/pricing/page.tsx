import { pricingFaqs } from "@/data/faqs";
import { pageMetadata } from "@/lib/metadata";
import { FaqSection } from "@/sections/shared/faq";
import { PricingPlans } from "@/sections/shared/pricing";

export const metadata = pageMetadata("Pricing", "Starter and Growth plans for local businesses. 14-day free trial, no credit card required, and 2 months free with annual billing.", "/pricing");

export default function PricingPage() {
  return (
    <>
      <section className="shell pt-14 sm:pt-20">
        <h1 className="h-page max-w-[14ch]">Pick a plan.<br />Bring them back.</h1>
        <p className="lead mt-6 max-w-[52ch] text-slate">Start with a 14-day free trial. Customers join for free, with no app to download.</p>
        <div className="mt-12"><PricingPlans showComparison /></div>
      </section>
      <FaqSection items={pricingFaqs} title="About billing" />
    </>
  );
}
