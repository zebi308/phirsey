import { bakery, coffeeHouse } from "@/data/businesses";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { ButtonLink } from "@/components/ui/button";
import { cta } from "@/data/navigation";

export function DualCta() {
  return (
    <section aria-label="Get started" className="pb-[clamp(4.5rem,9vw,8.5rem)]">
      <div className="shell grid gap-5 lg:grid-cols-[1.12fr_1fr]">
        <div className="leaf-xl relative flex min-h-[27rem] flex-col overflow-clip bg-burgundy p-8 text-white sm:p-12">
          <h2 className="h-section max-w-[14ch]">Your favourite places are waiting.</h2>
          <p className="lead mt-5 max-w-[32ch] text-white/90">Scan, register once, add your card to your wallet and start collecting rewards.</p>
          <div className="mt-auto pt-10"><ButtonLink href={cta.join.href} variant="light" size="lg" arrow>{cta.join.label}</ButtonLink></div>
          <ProgressArt kind="coffee" filled={coffeeHouse.stamps} total={coffeeHouse.stamps} className="absolute -bottom-6 -right-5 hidden w-56 sm:block" />
        </div>
        <div className="leaf-xl relative flex min-h-[27rem] flex-col overflow-clip bg-silver-100 p-8 sm:p-12">
          <h2 className="h-section max-w-[13ch]">Turn everyday customers into loyal customers.</h2>
          <p className="lead mt-5 max-w-[34ch] text-slate">Bring your loyalty programme online and become part of a growing network of local businesses.</p>
          <div className="mt-auto pt-10"><ButtonLink href={cta.register.href} variant="dark" size="lg" arrow>{cta.register.label}</ButtonLink></div>
          <ProgressArt kind="bakery" filled={bakery.stamps} total={bakery.stamps} className="absolute -bottom-12 -right-8 hidden w-40 rotate-[-8deg] xl:block" />
        </div>
      </div>
    </section>
  );
}
