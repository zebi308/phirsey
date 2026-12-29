import { MerchantDashboard } from "@/components/product/merchant-dashboard";
import { ButtonLink } from "@/components/ui/button";
import { cta } from "@/data/navigation";

const points = [
  { title: "Encourage repeat visits", text: "Give people a clear reason to choose you again." },
  { title: "Set your own rules", text: "You decide the stamps, the reward and who on your team can approve them." },
  { title: "Understand your regulars", text: "See visits, redemptions and busy days without counting paper cards." },
  { title: "No app to build or push", text: "Customers scan your QR code and keep your card in Apple Wallet or Google Wallet." },
];

export function BusinessSection() {
  return (
    <section className="section-y bg-ink text-white">
      <div className="shell">
        <div className="reveal flex flex-wrap items-end justify-between gap-8">
          <div>
            <h2 className="h-section max-w-[16ch]">Run your whole loyalty programme from one screen</h2>
            <p className="lead mt-5 max-w-[52ch] text-silver">Approve stamps, verify rewards, manage staff and see who’s coming back.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={cta.register.href} arrow>{cta.register.label}</ButtonLink>
            <ButtonLink href="/for-businesses" variant="outline-dark">Explore the features</ButtonLink>
          </div>
        </div>
        <div className="mt-12"><MerchantDashboard /></div>
        <ul className="mt-14 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {points.map((p) => (
            <li key={p.title} className="border-t-2 border-burgundy pt-5">
              <h3 className="h-card">{p.title}</h3><p className="mt-2 leading-relaxed text-mist">{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
