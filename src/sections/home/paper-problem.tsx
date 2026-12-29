import { bakery, coffeeHouse, pizzaRestaurant } from "@/data/businesses";
import { PaperCards } from "@/components/illustrations/paper-cards";
import { LoyaltyCard } from "@/components/product/loyalty-card";

const paper = ["Left at home when you need them", "Lost with nine stamps out of ten", "A different card for every place"];
const digital = ["On the phone you already carry", "Added to Apple Wallet or Google Wallet", "Stamps and rewards you can check any time"];

export function PaperProblem() {
  return (
    <section className="section-y">
      <div className="shell">
        <div className="reveal max-w-4xl">
          <h2 className="h-section">Loyalty deserves better than a drawer full of paper</h2>
          <p className="lead mt-6 max-w-[60ch] text-slate">
            PhirSay turns the paper cards of independent cafés, restaurants, bakeries and shops into digital ones that live in your phone’s wallet. Each business runs its own stamps and rewards. You just keep going back to the places you like.
          </p>
        </div>
        <div className="mt-14 grid gap-5 lg:grid-cols-2">
          <div className="leaf-xl flex flex-col bg-silver-200 p-7 sm:p-10">
            <PaperCards />
            <h3 className="mt-8 font-display text-2xl font-extrabold tracking-tight">Paper cards</h3>
            <ul className="mt-4 divide-y divide-ink/12 border-t border-ink/12">
              {paper.map((t) => <li key={t} className="py-3 text-[1.0625rem] text-slate">{t}</li>)}
            </ul>
          </div>
          <div className="leaf-xl flex flex-col bg-ink p-7 text-white sm:p-10">
            <div aria-hidden className="relative mx-auto h-72 w-full max-w-[21rem] sm:h-80">
              <LoyaltyCard programme={pizzaRestaurant} filled={5} className="absolute inset-x-6 top-0 h-48" />
              <LoyaltyCard programme={bakery} filled={2} className="absolute inset-x-3 top-14 h-48 shadow-phone" />
              <LoyaltyCard programme={coffeeHouse} filled={4} className="absolute inset-x-0 top-28 h-48 shadow-phone" />
            </div>
            <h3 className="mt-8 font-display text-2xl font-extrabold tracking-tight">PhirSay</h3>
            <ul className="mt-4 divide-y divide-white/15 border-t border-white/15">
              {digital.map((t) => <li key={t} className="py-3 text-[1.0625rem]">{t}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
