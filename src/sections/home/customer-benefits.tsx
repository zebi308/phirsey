import { Compass, CreditCard, Gift, TrendingUp } from "lucide-react";
import { RewardsWallet } from "@/components/product/rewards-wallet";
import { ButtonLink } from "@/components/ui/button";
import { IconTile } from "@/components/ui/icon-tile";

const benefits = [
  { icon: CreditCard, title: "One account, every card", text: "Your coffee stamps and your bakery stamps, side by side." },
  { icon: TrendingUp, title: "Progress you can see", text: "Know exactly how many visits stand between you and the next treat." },
  { icon: Gift, title: "Rewards that wait for you", text: "Unlocked rewards sit in your wallet until you redeem them at the counter or they expire." },
  { icon: Compass, title: "New places nearby", text: "Find participating businesses and start a card on your first visit." },
];

export function CustomerBenefits() {
  return (
    <section className="section-y bg-silver-50">
      <div className="shell grid items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <div className="relative order-last flex justify-center lg:order-first">
          <div aria-hidden className="leaf-xl absolute inset-x-0 inset-y-10 bg-burgundy" />
          <div className="relative"><RewardsWallet /></div>
        </div>
        <div>
          <h2 className="h-section reveal max-w-[13ch]">Your rewards, all in one wallet</h2>
          <p className="lead mt-5 max-w-[46ch] text-slate">Open a reward in the preview to see how redeeming works.</p>
          <ul className="mt-10 grid gap-8 sm:grid-cols-2">
            {benefits.map((b) => (
              <li key={b.title}>
                <IconTile icon={b.icon} />
                <h3 className="h-card mt-4">{b.title}</h3>
                <p className="mt-1.5 leading-relaxed text-slate">{b.text}</p>
              </li>
            ))}
          </ul>
          <ButtonLink href="/for-customers" variant="dark" arrow className="mt-10">Explore For Customers</ButtonLink>
        </div>
      </div>
    </section>
  );
}
