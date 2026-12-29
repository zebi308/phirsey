import { BarChart3, ClipboardCheck, Gift, SlidersHorizontal, UserCheck, Users } from "lucide-react";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { QrStand } from "@/components/illustrations/qr-stand";
import { MerchantDashboard } from "@/components/product/merchant-dashboard";
import { ProgrammeBuilder } from "@/components/product/programme-builder";
import { ButtonLink } from "@/components/ui/button";
import { IconTile } from "@/components/ui/icon-tile";
import { programmes } from "@/data/businesses";
import { cta } from "@/data/navigation";
import { pageMetadata } from "@/lib/metadata";
import { PricingPlans } from "@/sections/shared/pricing";
import { Verification } from "@/sections/shared/verification";

export const metadata = pageMetadata("For Businesses", "Launch a digital loyalty programme for your café, restaurant, bakery or shop with no app to build or download. Customers scan your QR code and keep your card in Apple Wallet or Google Wallet.", "/for-businesses");

const surface = { burgundy: "bg-burgundy text-white", ink: "bg-ink text-white", silver: "bg-silver text-ink" };
const tools = [
  { icon: SlidersHorizontal, title: "Programmes your way", text: "Choose the number of stamps and the reward, and manage the programme as you go." },
  { icon: ClipboardCheck, title: "Stamp approval", text: "Your team confirms each eligible purchase before a stamp is added." },
  { icon: Gift, title: "Reward verification", text: "Match the code on the customer’s wallet card and record the redemption." },
  { icon: Users, title: "Staff accounts", text: "Add team members and decide what each of them can do." },
  { icon: UserCheck, title: "Customer engagement", text: "See who takes part, who returns and who is close to a reward." },
  { icon: BarChart3, title: "Business analytics", text: "Follow visits, stamps and redemptions over time." },
];
const scanSteps = [
  { title: "First visit", text: "They scan and register with their full name, date of birth and phone number." },
  { title: "In their wallet", text: "Your loyalty card is added to Apple Wallet or Google Wallet." },
  { title: "Every visit after", text: "They scan the same code, verify their identity and collect a stamp." },
];
const admin = [
  { title: "You register", text: "Tell us about your business, your branches and the programme you have in mind." },
  { title: "PhirSay reviews", text: "A central team reviews and approves businesses before they join the platform." },
  { title: "You launch", text: "Set up your programme, add your staff and start welcoming customers back." },
  { title: "We keep watch", text: "Central administration monitors platform activity, reviews suspicious transactions and can suspend accounts where necessary." },
];

export default function ForBusinessesPage() {
  return (
    <>
      <section className="overflow-clip bg-ink text-white">
        <div className="shell pt-14 sm:pt-20">
          <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
            <h1 className="h-page max-w-[13ch]">Give customers a reason to come back</h1>
            <div>
              <p className="lead text-silver">PhirSay gives local businesses a complete digital loyalty programme, with no app for you to build or for customers to download.</p>
              <div className="mt-7 flex flex-wrap gap-3"><ButtonLink href={cta.register.href} size="lg" arrow>{cta.register.label}</ButtonLink><ButtonLink href="#builder" size="lg" variant="outline-dark">Design a card</ButtonLink></div>
            </div>
          </div>
          <div className="mt-14 pb-20 sm:pb-28"><MerchantDashboard /></div>
        </div>
      </section>

      <section className="section-y">
        <div className="shell">
          <h2 className="h-section reveal max-w-[16ch]">Your counter, your rules, your reward</h2>
          <p className="lead mt-5 max-w-[52ch] text-slate">Three examples of what a programme could look like.</p>
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {programmes.map((p) => (
              <article key={p.id} className={`leaf-xl flex min-w-0 items-center gap-5 p-6 sm:gap-6 sm:p-9 lg:flex-col lg:items-start ${surface[p.tone]}`}>
                <ProgressArt kind={p.id} filled={p.stamps - (p.id === "coffee" ? 1 : 2)} total={p.stamps} className="w-24 shrink-0 min-[360px]:w-28 sm:w-44 lg:mx-auto lg:w-full lg:max-w-60" />
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-extrabold tracking-tight min-[360px]:text-2xl sm:text-3xl">{p.business}</h3>
                  <p className="mt-2 text-lg leading-snug opacity-90">{p.stamps} stamps for {p.reward.toLowerCase()}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-[clamp(4.5rem,9vw,8.5rem)]">
        <div className="shell">
          <div className="leaf-xl grid items-center gap-12 overflow-clip bg-ink p-8 text-white sm:p-14 lg:grid-cols-[1fr_auto] lg:gap-20">
            <div>
              <h2 className="h-section max-w-[16ch]">A QR code on your counter does the talking</h2>
              <p className="lead mt-5 max-w-[52ch] text-silver">Your team never has to ask anyone to install an app. A phone camera is all your customers need.</p>
              <ol className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-3">
                {scanSteps.map((s) => <li key={s.title} className="border-t-2 border-burgundy pt-4"><h3 className="h-card">{s.title}</h3><p className="mt-1.5 leading-relaxed text-mist">{s.text}</p></li>)}
              </ol>
            </div>
            <QrStand className="mx-auto w-56 lg:mr-6" />
          </div>
        </div>
      </section>

      <section id="builder" className="section-y bg-silver-50">
        <div className="shell">
          <div className="reveal mb-12"><h2 className="h-section max-w-[16ch]">Sketch your programme in a minute</h2><p className="lead mt-5 max-w-[52ch] text-slate">Change the details and watch the card update. If you like it, take the idea with you to registration.</p></div>
          <ProgrammeBuilder />
        </div>
      </section>

      <section className="section-y">
        <div className="shell grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <h2 className="h-section max-w-[12ch]">Everything behind the counter</h2>
            <p className="lead mt-5 max-w-[38ch] text-slate">One merchant account for the people, the programme and the numbers.</p>
            <ButtonLink href={cta.register.href} arrow className="mt-8">{cta.register.label}</ButtonLink>
          </div>
          <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
            {tools.map((t) => <li key={t.title} className="reveal"><IconTile icon={t.icon} /><h3 className="h-card mt-4">{t.title}</h3><p className="mt-1.5 leading-relaxed text-slate">{t.text}</p></li>)}
          </ul>
        </div>
      </section>

      <Verification />

      <section className="section-y bg-burgundy text-white">
        <div className="shell">
          <h2 className="h-section reveal max-w-[18ch]">A network that’s looked after</h2>
          <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {admin.map((a, i) => (
              <li key={a.title}><span className="leaf-dot grid size-12 place-items-center bg-white font-display text-xl font-extrabold text-burgundy">{i + 1}</span><h3 className="h-card mt-5">{a.title}</h3><p className="mt-2 leading-relaxed text-white/90">{a.text}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-y">
        <div className="shell">
          <div className="reveal mb-10"><h2 className="h-section max-w-[16ch]">Start with 14 days free</h2><p className="lead mt-5 text-slate">Two plans. Both include unlimited members.</p></div>
          <PricingPlans />
        </div>
      </section>

      <section className="pb-[clamp(4.5rem,9vw,8.5rem)]">
        <div className="shell">
          <div className="leaf-xl flex flex-wrap items-end justify-between gap-8 bg-ink p-8 text-white sm:p-14">
            <div><h2 className="h-section max-w-[15ch]">Turn everyday customers into loyal customers.</h2><p className="lead mt-5 max-w-[44ch] text-silver">Bring your loyalty programme online and become part of a growing network of local businesses.</p></div>
            <ButtonLink href={cta.register.href} size="lg" arrow>{cta.register.label}</ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
