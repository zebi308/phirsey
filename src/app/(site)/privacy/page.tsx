import { pageMetadata } from "@/lib/metadata";
import { LegalPage } from "@/sections/shared/legal-page";

export const metadata = pageMetadata("Privacy Policy", "What PhirSay stores, why, and who can see it.", "/privacy");

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" intro="What we store when you use PhirSay, why we need it and who can see it." sections={[
      { heading: "If you have a loyalty card", body: "We store your name, mobile number, your birthday if you choose to give it, your PIN in scrambled form, and your visits, stamps, points and rewards." },
      { heading: "What a business can see", body: "A business you join sees your name, number, birthday, visits and rewards at that business only. It never sees your PIN or which other businesses you’ve joined. It can add a private note or tag about you as a customer." },
      { heading: "Messages and offers", body: "A business can only send you offers if you said yes to them. You can switch offers off on your card at any time. Alerts on your phone are separate, and only work if you turn them on." },
      { heading: "If you register a business", body: "We store the details you give us about yourself and your business, your login, your plan, your invoices and a history of changes to your account." },
      { heading: "Where it’s stored", body: "Information is stored with our hosting provider, Supabase, in the European Union. If you turn on alerts, they are delivered by your browser’s own service, such as Google or Apple. We don’t sell information to anyone." },
      { heading: "Your location", body: "If you save your card to Apple Wallet or Google Wallet, your phone may show it when you’re near the shop. Your phone works this out itself. PhirSay and the shop never see where you are." },
      { heading: "Cookies", body: "We use cookies only to keep you signed in. There are no advertising or analytics cookies." },
      { heading: "Deleting your information", body: "You can ask a business to remove you. This deletes your card, stamps, rewards and history at that business for good. To delete your whole PhirSay account, contact us." },
      { heading: "Contact", body: "A privacy contact will be published here before launch." },
    ]} />
  );
}
