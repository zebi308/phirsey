import { Suspense } from "react";
import { RegisterFormLoader, RegisterFormSkeleton } from "@/components/forms/register-form-loader";
import { LoyaltyCard } from "@/components/product/loyalty-card";
import { bakery, coffeeHouse, pizzaRestaurant } from "@/data/businesses";
import { pageMetadata } from "@/lib/metadata";
import { FormShell } from "@/sections/shared/form-shell";

export const metadata = pageMetadata("Register Your Business", "Request a 14-day free trial of PhirSay for your café, restaurant, bakery or shop.", "/register");

export default function RegisterPage() {
  return (
    <FormShell title="Loyalty they’ll come back for." text="Your stamps, your rewards, your rules. In one place with the other businesses your customers love."
      art={
        <div aria-hidden className="relative mx-auto h-[21rem] max-w-md [@media(max-height:760px)]:hidden">
          <div className="leaf-xl absolute -bottom-28 -left-24 -right-24 top-24 bg-burgundy" />
          <LoyaltyCard programme={pizzaRestaurant} filled={5} className="absolute left-0 top-0 h-44 w-72 -rotate-[8deg] shadow-phone" />
          <LoyaltyCard programme={bakery} filled={2} className="absolute right-0 top-20 h-44 w-72 rotate-[7deg] shadow-phone" />
          <LoyaltyCard programme={coffeeHouse} filled={4} className="absolute left-6 top-40 h-44 w-72 -rotate-[3deg] shadow-phone ring-1 ring-white/25" />
        </div>
      }>
      <Suspense fallback={<RegisterFormSkeleton />}><RegisterFormLoader /></Suspense>
    </FormShell>
  );
}
