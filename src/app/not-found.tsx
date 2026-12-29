import { ButtonLink } from "@/components/ui/button";
import { ProgressArt } from "@/components/illustrations/progress-art";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="shell grid items-center gap-10 py-20 lg:grid-cols-2">
        <div>
          <h1 className="h-page max-w-[12ch]">This page left without its stamp</h1>
          <p className="lead mt-5 text-slate">The link may be old or mistyped. Let’s get you back to somewhere useful.</p>
          <div className="mt-8 flex flex-wrap gap-3"><ButtonLink href="/" arrow>Go to homepage</ButtonLink><ButtonLink href="/how-it-works" variant="outline">How It Works</ButtonLink></div>
        </div>
        <div className="leaf-xl bg-burgundy p-10"><ProgressArt kind="coffee" filled={0} total={5} className="mx-auto w-full max-w-xs" /></div>
      </main>
      <Footer />
    </>
  );
}
