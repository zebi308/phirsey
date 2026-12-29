import { pageMetadata } from "@/lib/metadata";
import { LegalPage } from "@/sections/shared/legal-page";

export const metadata = pageMetadata("Terms and Conditions", "Terms for the PhirSay preview website.", "/terms");

export default function TermsPage() {
  return (
    <LegalPage title="Terms and Conditions" intro="These points summarise the platform rules shown on this website. They are not a contract." sections={[
      { heading: "Preview website", body: "Product screens, businesses, people and figures on this website are illustrative. No customer registrations, wallet cards, trials, stamps, rewards or payments are created here." },
      { heading: "Stamps", body: "One verified customer can earn a maximum of one eligible stamp per participating business per calendar day. Each business sets which purchases are eligible." },
      { heading: "Rewards", body: "Stamps and rewards are specific to the business that issued them and can’t be transferred between businesses. Rewards are redeemed after staff verification." },
      { heading: "Business plans", body: "Plan prices, setup fees and billing conditions are shown on the pricing page. Prices exclude sales tax." },
      { heading: "Registrations", body: "Business registrations are subject to review. The final terms will explain when a business or customer may be suspended and how to appeal." },
    ]} />
  );
}
