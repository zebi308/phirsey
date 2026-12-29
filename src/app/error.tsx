"use client";

import { Button, ButtonLink } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="grid min-h-dvh place-items-center bg-ink px-5 text-white">
      <div className="max-w-xl">
        <h1 className="h-section">Something went wrong on this page</h1>
        <p className="lead mt-5 text-silver">Try loading it again. If that doesn’t help, head back to the homepage.</p>
        <div className="mt-8 flex flex-wrap gap-3"><Button onClick={reset}>Try again</Button><ButtonLink href="/" variant="outline-dark">Go to homepage</ButtonLink></div>
      </div>
    </main>
  );
}
