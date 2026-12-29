import { Gift, QrCode, TrendingUp, WalletCards } from "lucide-react";
import { WalletDemo } from "@/components/product/wallet-demo";
import { ButtonLink } from "@/components/ui/button";
import { IconTile } from "@/components/ui/icon-tile";

const benefits = [
  { icon: WalletCards, title: "In Apple or Google Wallet", text: "Your card is added to the wallet that’s already on your phone." },
  { icon: TrendingUp, title: "Progress you can see", text: "Open your card to see your stamps and how many visits are left." },
  { icon: Gift, title: "Rewards at the counter", text: "When a reward is ready, it shows on your card. Show it to staff to redeem." },
  { icon: QrCode, title: "One scan per visit", text: "Scan the same QR code, verify it’s you and collect your stamp." },
];

export function CustomerBenefits() {
  return (
    <section className="section-y bg-silver-50">
      <div className="shell grid items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <div className="relative order-last flex justify-center lg:order-first">
          <div aria-hidden className="leaf-xl absolute inset-x-0 inset-y-10 bg-burgundy" />
          <div className="relative"><WalletDemo /></div>
        </div>
        <div>
          <h2 className="h-section reveal max-w-[13ch]">Your cards live in your phone’s wallet</h2>
          <p className="lead mt-5 max-w-[46ch] text-slate">Tap a card in the preview to check its progress. The Coffee House reward is ready to redeem.</p>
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
