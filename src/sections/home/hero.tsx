import { Ribbon } from "@/components/brand/ribbon";
import { HeroPhone } from "@/components/product/hero-phone";
import { ButtonLink } from "@/components/ui/button";
import { cta } from "@/data/navigation";
import { site } from "@/data/site";

export function Hero() {
  return (
    <section className="relative overflow-clip bg-ink text-white">
      <Ribbon className="absolute -right-[12%] bottom-[-6%] h-[64%] w-[125%] lg:-right-[6%] lg:bottom-[-10%] lg:h-[86%] lg:w-[86%]" />
      <div className="shell relative grid items-center gap-12 pb-0 pt-12 sm:pt-16 lg:min-h-[calc(100dvh-76px)] lg:grid-cols-[1.08fr_1fr] lg:gap-6 lg:py-14">
        <div>
          <h1 className="h-hero max-w-[9ch]">{site.headline}</h1>
          <p className="mt-6 font-display text-[clamp(1.3rem,2.3vw,1.75rem)] font-bold tracking-tight">{site.subheadline}</p>
          <p className="lead mt-4 max-w-[42ch] text-silver">Scan the QR code, register once, add your card to your phone’s wallet and start collecting rewards. No app to download.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href={cta.join.href} size="lg" variant="light" arrow>{cta.join.label}</ButtonLink>
            <ButtonLink href="/for-businesses" size="lg" variant="outline-dark" className="bg-ink/40">For Businesses</ButtonLink>
          </div>
        </div>
        <div className="pb-10 lg:pb-0"><HeroPhone /></div>
      </div>
    </section>
  );
}
