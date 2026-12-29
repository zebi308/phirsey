import type { ReactNode } from "react";
import { BackToTop } from "@/components/layout/back-to-top";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1} className="focus:outline-none">{children}</main>
      <Footer />
      <BackToTop />
    </>
  );
}
