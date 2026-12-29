import { ButtonLink } from "@/components/ui/button";
import { contactChannels, socialChannels } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Contact Us", "How to reach the PhirSay team.", "/contact");

const row = "grid gap-1 border-t border-ink/15 py-5 sm:grid-cols-[1fr_1.4fr]";

export default function ContactPage() {
  return (
    <section className="shell grid gap-14 py-14 sm:py-20 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
      <div>
        <h1 className="h-page max-w-[9ch]">Let’s talk</h1>
        <p className="lead mt-6 max-w-[42ch] text-slate">Our contact details will be published here before launch. If you run a business, the registration form shows what we’ll ask you.</p>
        <div className="mt-8 flex flex-wrap gap-3"><ButtonLink href="/register" arrow>Register Your Business</ButtonLink><ButtonLink href="/#faq" variant="outline">Read the FAQs</ButtonLink></div>
      </div>
      <div>
        <h2 className="mb-5 font-display text-2xl font-extrabold tracking-tight">Contact details</h2>
        <dl>{contactChannels.map((c) => <div key={c.label} className={row}><dt className="font-bold">{c.label}</dt><dd className="text-slate">{c.href && c.value ? <a href={c.href} className="font-bold text-burgundy underline underline-offset-4">{c.value}</a> : c.value ?? "Placeholder: to be confirmed"}</dd></div>)}</dl>
        <h2 id="social" className="mb-5 mt-12 font-display text-2xl font-extrabold tracking-tight">Social channels</h2>
        <dl>{socialChannels.map((c) => <div key={c.label} className={row}><dt className="font-bold">{c.label}</dt><dd className="text-slate">{c.href ? <a href={c.href} className="font-bold text-burgundy underline underline-offset-4">Visit</a> : "Placeholder: account not announced yet"}</dd></div>)}</dl>
      </div>
    </section>
  );
}
