import { pageMetadata } from "@/lib/metadata";
import { LegalPage } from "@/sections/shared/legal-page";

export const metadata = pageMetadata("Privacy Policy", "How the PhirSay preview website handles information.", "/privacy");

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" intro="This describes how the current preview website behaves." sections={[
      { heading: "Forms on this website", body: "The business registration and customer card forms are demonstrations. What you type stays in your browser tab and is cleared when you leave or refresh the page. It is not sent to PhirSay or stored." },
      { heading: "Cookies and tracking", body: "This website does not set advertising or analytics cookies." },
      { heading: "When the platform launches", body: "Customers will be asked for their full name, date of birth and phone number, and their loyalty card can be added to Apple Wallet or Google Wallet. The final policy will explain what customer and business information is collected, why it is needed, how long it is kept, who can access it, and how to request a copy, correction or deletion." },
      { heading: "Contact", body: "A privacy contact will be published here before launch." },
    ]} />
  );
}
