/**
 * The single source of truth for pricing. Change a number here and every
 * page, card, table and form updates. All amounts are in Pakistani rupees.
 */
import { site } from "./site";

export type PlanId = "starter" | "growth";
export type Billing = "monthly" | "annual";

export type Plan = {
  id: PlanId;
  name: string;
  summary: string;
  mostPopular: boolean;
  /** Price per month when billed monthly. */
  monthly: number;
  /** Total billed once a year. */
  annualTotal: number;
  setup: { base: number; perBranch: number };
  features: string[];
};

export const plans: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    summary: "For small businesses getting started.",
    mostPopular: false,
    monthly: 6000,
    annualTotal: 60000,
    setup: { base: 5000, perBranch: 2500 },
    features: [
      "2 branches",
      "Stamp or points card",
      "Unlimited members",
      "Free lock-screen push",
      "Core analytics",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    summary: "For brands serious about regulars.",
    mostPopular: true,
    monthly: 12000,
    annualTotal: 120000,
    setup: { base: 5000, perBranch: 5000 },
    features: [
      "Up to 5 branches",
      "Stamps, points & coupons",
      "Unlimited members",
      "Free lock-screen push",
      "Advanced analytics & churn risk",
      "Birthday & win-back automation",
    ],
  },
];

/** `true` and `false` render as a tick and a dash. */
export const comparison: { feature: string; starter: string | boolean; growth: string | boolean }[] = [
  { feature: "Branches", starter: "2 branches", growth: "Up to 5 branches" },
  { feature: "Campaign types", starter: "Stamp or points card", growth: "Stamps, points & coupons" },
  { feature: "Unlimited members", starter: true, growth: true },
  { feature: "Free lock-screen push", starter: true, growth: true },
  { feature: "Analytics", starter: "Core analytics", growth: "Advanced analytics & churn risk" },
  { feature: "Birthday & win-back automation", starter: false, growth: true },
  { feature: "Scheduled campaigns", starter: false, growth: true },
  { feature: "Support", starter: "Email support", growth: "Email support" },
];

export const annualOffer = "Get 2 Months Free with Annual Billing";

export const pricingTerms = [
  `${site.trialDays}-day free trial for new businesses`,
  "No credit card required",
  "Monthly plans can be cancelled any time",
  "Prices exclude sales tax",
  "Setup is charged separately",
];

export const trialCta = "Request Free Trial";

export const formatPkr = (amount: number) => `Rs ${amount.toLocaleString("en-US")}`;
export const annualPerMonth = (plan: Plan) => Math.round(plan.annualTotal / 12);
export const annualSaving = (plan: Plan) => plan.monthly * 12 - plan.annualTotal;
export const getPlan = (id: string | null) => plans.find((plan) => plan.id === id);
export const trialHref = (plan: PlanId, billing: Billing) => `/register?plan=${plan}&billing=${billing}`;
