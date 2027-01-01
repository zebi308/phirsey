"use server";

import { z } from "zod";
import { branchOptions, businessTypeOptions } from "@/data/registration";
import { dbFail, done, fail, fieldErrors, type Result } from "@/lib/result";
import type { RegistrationPayload } from "@/lib/registration";
import { isConfigured, serverDb, userDb } from "@/lib/server/db";
import { allow, tooMany } from "@/lib/server/request";

const schema = z.object({
  contactName: z.string().trim().min(2, "Enter your name.").max(80),
  email: z.email("Enter a valid email.").max(200),
  businessName: z.string().trim().min(2, "Enter your business name.").max(80),
  branches: z.enum(branchOptions.map((o) => o.value)),
  phone: z.string().regex(/^\+\d{8,15}$/, "Enter your phone number."),
  businessType: z.enum(businessTypeOptions.map((o) => o.value)).nullable(),
  note: z.string().max(1000).nullable(),
  plan: z.enum(["starter", "growth"]).nullable(),
  billing: z.enum(["monthly", "annual"]).nullable(),
  consent: z.literal(true),
  password: z.string().min(8, "Use at least 8 characters.").max(72, "Use 72 characters or fewer."),
});
const slugOf = (name: string) => {
  const s = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 44).replace(/-+$/, "");
  return s.length >= 3 ? s : `shop-${Math.random().toString(36).slice(2, 7)}`;
};

/** Creates the login and the business. PhirSay reviews it before the trial starts. */
export async function registerBusiness(payload: RegistrationPayload & { password: string }): Promise<Result> {
  if (!isConfigured) return fail("Registration isn’t switched on yet. Please try again later.");
  const input = schema.safeParse(payload);
  if (!input.success) return fieldErrors(input.error.issues);
  if (!(await allow("register", 5, 3600))) return fail(tooMany);
  const v = input.data;
  const db = serverDb();
  const email = v.email.toLowerCase();
  const { data: created, error } = await db.auth.admin.createUser({ email, password: v.password, email_confirm: true });
  if (error || !created.user) {
    if (error?.code === "email_exists") return fail("This email already has an account. Log in instead.", { email: "This email already has an account. Log in instead." });
    if (error?.code === "weak_password") return fail("Choose a stronger password.", { password: "Choose a stronger password." });
    console.error("[register]", error?.code, error?.message);
    return fail("We couldn’t create your account. Please try again.");
  }
  const note = [v.branches !== "1" && `Branches: ${v.branches}`, v.note].filter(Boolean).join("\n") || null;
  const { error: failed } = await db.rpc("register_business", {
    p_user: created.user.id, p_contact: v.contactName, p_email: email, p_name: v.businessName, p_slug: slugOf(v.businessName),
    p_category: v.businessType ?? "other", p_phone: v.phone, p_plan: v.plan ?? "growth", p_billing: v.billing ?? "monthly", p_note: note as string,
  });
  if (failed) { await db.auth.admin.deleteUser(created.user.id); return dbFail(failed); }
  await (await userDb()).auth.signInWithPassword({ email, password: v.password });
  return done();
}
