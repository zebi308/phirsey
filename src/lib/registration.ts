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
  password: string;
  consent: boolean;
};

export type RegistrationErrors = Partial<Record<keyof RegistrationValues, string>>;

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

export const emptyRegistration: RegistrationValues = {
  contactName: "", email: "", businessName: "", branches: "1",
  phoneCountry: "PK", phone: "", businessType: "", note: "", password: "", consent: false,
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
  if (values.password.length < 8) errors.password = values.password ? "Use at least 8 characters." : "Choose a password.";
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
