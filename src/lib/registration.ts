import type { Billing, PlanId } from "@/data/pricing";
import { parsePhone, validateEmail, validateName } from "./validation";

export type RegistrationValues = {
  contactName: string;
  email: string;
  businessName: string;
  branches: string;
  phoneCountry: string;
  phone: string;
  businessType: string;
  note: string;
  consent: boolean;
};

export type RegistrationErrors = Partial<Record<keyof RegistrationValues, string>>;

/** The shape a future API receives. */
export type RegistrationPayload = {
  contactName: string;
  email: string;
  businessName: string;
  branches: string;
  phone: string;
  businessType: string | null;
  note: string | null;
  plan: PlanId | null;
  billing: Billing | null;
  consent: true;
};

/** `demo` means nothing left the browser. `sent` means a configured API accepted the request. */
export type RegistrationResult = { status: "demo" | "sent"; payload: RegistrationPayload };

export const emptyRegistration: RegistrationValues = {
  contactName: "", email: "", businessName: "", branches: "1",
  phoneCountry: "PK", phone: "", businessType: "", note: "", consent: false,
};

export function validateRegistration(values: RegistrationValues): RegistrationErrors {
  const errors: RegistrationErrors = {};
  const name = validateName(values.contactName);
  const email = validateEmail(values.email);
  const business = validateName(values.businessName, "your business name");
  const phone = parsePhone(values.phone, values.phoneCountry);
  if (name) errors.contactName = name;
  if (email) errors.email = email;
  if (business) errors.businessName = business;
  if (!phone.ok) errors.phone = phone.error;
  if (!values.consent) errors.consent = "Tick the box to continue.";
  return errors;
}

export function toPayload(
  values: RegistrationValues,
  plan: PlanId | null,
  billing: Billing | null,
): RegistrationPayload {
  const phone = parsePhone(values.phone, values.phoneCountry);
  if (!phone.ok) throw new Error("toPayload called with unvalidated values");
  return {
    contactName: values.contactName.trim(),
    email: values.email.trim(),
    businessName: values.businessName.trim(),
    branches: values.branches,
    phone: phone.e164,
    businessType: values.businessType || null,
    note: values.note.trim() || null,
    plan,
    billing: plan ? billing : null,
    consent: true,
  };
}

/**
 * The only place that talks to a backend.
 *
 * Without NEXT_PUBLIC_REGISTRATION_API_URL this is a demonstration: it resolves
 * with `demo` and sends nothing. Set the variable to POST the payload as JSON.
 */
export async function submitRegistration(payload: RegistrationPayload): Promise<RegistrationResult> {
  const endpoint = process.env.NEXT_PUBLIC_REGISTRATION_API_URL;
  if (!endpoint) {
    await new Promise((resolve) => setTimeout(resolve, 700));
    return { status: "demo", payload };
  }
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Registration API responded with ${response.status}`);
  return { status: "sent", payload };
}
