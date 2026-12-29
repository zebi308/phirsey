"use client";

import { useSearchParams } from "next/navigation";
import { getPlan } from "@/data/pricing";
import { RegisterForm } from "./register-form";

/** Reads the chosen plan, billing period and programme idea from the link. */
export function RegisterFormLoader() {
  const params = useSearchParams();
  return <RegisterForm plan={getPlan(params.get("plan"))} billing={params.get("billing") === "annual" ? "annual" : "monthly"} idea={params.get("idea")?.slice(0, 120)} />;
}

export function RegisterFormSkeleton() {
  return (
    <div role="status" aria-label="Loading the registration form" className="animate-pulse">
      <div className="h-12 w-3/4 rounded-lg bg-silver-100" /><div className="mt-5 h-6 w-full rounded bg-silver-100" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-20 rounded-lg bg-silver-100" />)}</div>
      <div className="mt-8 h-14 rounded-lg bg-silver-200" />
    </div>
  );
}
