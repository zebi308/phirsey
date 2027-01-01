"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <div className="py-16"><h1 className="font-display text-3xl font-extrabold tracking-tight">This page didn’t load</h1><p className="mt-2 text-slate">Your data is safe. Try again, and check your internet connection if it keeps happening.</p><Button onClick={reset} className="mt-6">Try again</Button></div>;
}
