import { EligibilityCheck } from "@/components/product/eligibility-check";

export function Verification() {
  return (
    <section id="verification" className="section-y bg-silver-50">
      <div className="shell">
        <div className="reveal grid gap-5 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-14">
          <h2 className="h-section max-w-[16ch]">A stamp means someone really visited</h2>
          <p className="lead text-slate">One verified customer can earn one eligible stamp per business per day. PhirSay is designed to check each request before anything lands on a card.</p>
        </div>
        <div className="mt-12"><EligibilityCheck /></div>
      </div>
    </section>
  );
}
