import { pageMetadata } from "@/lib/metadata";
import { LegalPage } from "@/sections/shared/legal-page";

export const metadata = pageMetadata("Terms and Conditions", "The rules for using PhirSay.", "/terms");

export default function TermsPage() {
  return (
    <LegalPage title="Terms and Conditions" intro="These points summarise how PhirSay works for customers and businesses." sections={[
      { heading: "Examples on this website", body: "Sample businesses, people and figures in our product previews are illustrative." },
      { heading: "Stamps", body: "A customer can earn a maximum of one stamp per business per calendar day. Each business sets which purchases count." },
      { heading: "Rewards", body: "Stamps and rewards are specific to the business that issued them and can’t be transferred between businesses. Staff at the business confirm each reward. Some rewards expire, and your card shows the date." },
      { heading: "Business plans", body: "Plan prices, setup fees and billing conditions are shown on the pricing page. Prices exclude sales tax. The free trial starts when we approve your business. Plans don’t renew by themselves." },
      { heading: "Registrations", body: "Business registrations are subject to review. We may suspend a business that misuses the platform or its customers’ information." },
    ]} />
  );
}
