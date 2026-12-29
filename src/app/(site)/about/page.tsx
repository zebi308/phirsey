import { ButtonLink } from "@/components/ui/button";
import { cta } from "@/data/navigation";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("About Us", "PhirSay is built around a simple belief: loyal customers deserve to be rewarded, and local businesses deserve better ways to keep them.", "/about");

export default function AboutPage() {
  return (
    <>
      <section className="overflow-clip bg-burgundy text-white">
        <div className="shell grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <h1 className="h-page max-w-[13ch]">Loyal customers deserve to be rewarded</h1>
            <p className="lead mt-6 max-w-[46ch] text-white/90">And local businesses deserve better ways to build lasting relationships with them. PhirSay is built around that simple belief.</p>
          </div>
          <div className="text-center">
            <p lang="ur" dir="rtl" className="font-urdu text-[clamp(4.75rem,11vw,8.5rem)] leading-[2.3]">{site.urduName}</p>
            <p className="mx-auto max-w-[30ch] text-lg text-white/90">Phir say means “once again”. It’s what we hope you’ll say on your way out of a place you love.</p>
          </div>
        </div>
      </section>

      <section className="section-y">
        <div className="shell">
          <p className="reveal max-w-[28ch] font-display text-[clamp(1.8rem,3.7vw,3.1rem)] font-bold leading-[1.18] tracking-[-0.028em]">We want to make loyalty programmes accessible, convenient and beneficial for everyone.</p>
          <div className="mt-16 grid gap-5 lg:grid-cols-2">
            <div className="leaf-xl bg-silver-100 p-8 sm:p-12"><h2 className="font-display text-3xl font-extrabold tracking-tight">For customers</h2><p className="lead mt-4 text-slate">Scan, register once and keep your loyalty cards in your phone’s wallet. No paper to carry, no app to download and no guessing how close you are.</p><ButtonLink href="/for-customers" variant="outline" arrow className="mt-8">For Customers</ButtonLink></div>
            <div className="leaf-xl bg-ink p-8 text-white sm:p-12"><h2 className="font-display text-3xl font-extrabold tracking-tight">For businesses</h2><p className="lead mt-4 text-silver">A simple digital system to encourage customers to return, recognise their loyalty and build stronger relationships.</p><ButtonLink href="/for-businesses" variant="outline-dark" arrow className="mt-8">For Businesses</ButtonLink></div>
          </div>
        </div>
      </section>

      <section className="section-y bg-silver-50">
        <div className="shell grid gap-10 lg:grid-cols-2 lg:gap-20">
          <h2 className="h-section max-w-[14ch]">A connected network, still made of independents</h2>
          <div className="lead grid gap-5 text-slate">
            <p>Our vision is a connected loyalty network where every visit can bring customers closer to something rewarding.</p>
            <p>Every business keeps its own identity, its own programme and its own rewards. What they share is a front door: one place where customers can find them, return to them and be recognised.</p>
            <p>We’re starting in Islamabad, with the cafés, restaurants, bakeries and shops that already know their regulars by name.</p>
          </div>
        </div>
      </section>

      <section className="section-y">
        <div className="shell flex flex-wrap items-end justify-between gap-8">
          <h2 className="h-page max-w-[12ch]">{site.tagline}</h2>
          <div className="flex flex-wrap gap-3"><ButtonLink href={cta.join.href} size="lg" arrow>{cta.join.label}</ButtonLink><ButtonLink href={cta.register.href} size="lg" variant="dark">{cta.register.label}</ButtonLink></div>
        </div>
      </section>
    </>
  );
}
