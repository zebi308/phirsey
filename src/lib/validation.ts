import { dialCodes } from "@/data/registration";

export type PhoneResult = { ok: true; e164: string } | { ok: false; error: string };

/** Accepts local numbers (0300 1234567), numbers without the zero, and full +country numbers. */
export function parsePhone(raw: string, countryId = "PK"): PhoneResult {
  const input = raw.trim();
  if (!input) return { ok: false, error: "Enter your phone or WhatsApp number." };
  if (/[^\d\s()+.-]/.test(input)) return { ok: false, error: "Use digits only, for example 300 1234567." };

  const digits = input.replace(/\D/g, "");
  let full: string;
  if (input.startsWith("+") || input.startsWith("00")) {
    full = input.startsWith("+") ? digits : digits.slice(2);
  } else {
    const dial = (dialCodes.find((c) => c.id === countryId)?.dial ?? "+92").slice(1);
    full = dial + digits.replace(/^0/, "");
  }

  if (full.startsWith("92")) {
    const national = full.slice(2).replace(/^0/, "");
    if (!/^3\d{9}$/.test(national)) {
      return { ok: false, error: "Enter a Pakistani mobile number, for example 300 1234567." };
    }
    return { ok: true, e164: `+92${national}` };
  }
  if (full.length < 8 || full.length > 15) return { ok: false, error: "Check the number. It looks too short or too long." };
  return { ok: true, e164: `+${full}` };
}

export function validateName(value: string, label = "your name") {
  const name = value.trim();
  if (!name) return `Enter ${label}.`;
  if (name.length < 2) return `Enter ${label} in full.`;
  return undefined;
}

export function validateEmail(value: string) {
  const email = value.trim();
  if (!email) return "Enter your work email.";
  if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(email)) return "Enter a valid email, for example name@business.com.";
  return undefined;
}
