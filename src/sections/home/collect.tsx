import { StampPlayground } from "@/components/product/stamp-playground";
import { ButtonLink } from "@/components/ui/button";

export function Collect() {
  return (
    <section className="pb-[clamp(4.5rem,9vw,8.5rem)]">
      <div className="shell">
        <div className="reveal mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="h-section max-w-[17ch]">Watch every visit add up</h2>
            <p className="lead mt-5 max-w-[50ch] text-slate">Buy something, scan the QR code, get your stamp. Pick a card and try it.</p>
          </div>
          <ButtonLink href="/how-it-works" variant="outline" arrow>See how it works</ButtonLink>
        </div>
        <StampPlayground />
      </div>
    </section>
  );
}
