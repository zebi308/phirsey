"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { done, fail, fieldErrors, type Result } from "@/lib/result";
import { isAdmin } from "@/lib/server/auth";
import { serverDb, userDb } from "@/lib/server/db";
import { allow, origin, tooMany } from "@/lib/server/request";

const safeNext = (next: unknown) => (typeof next === "string" && /^\/(dashboard|admin)(\/[\w-]+)*$/.test(next) ? next : null);

export async function signIn(data: FormData): Promise<Result> {
  const input = z.object({ email: z.email("Enter your email address."), password: z.string().min(1, "Enter your password.") }).safeParse(Object.fromEntries(data));
  if (!input.success) return fieldErrors(input.error.issues);
  if (!(await allow("login", 20, 900)) || !(await allow("login-email", 10, 900, input.data.email.toLowerCase()))) return fail(tooMany);
  const db = await userDb();
  const { data: session, error } = await db.auth.signInWithPassword(input.data);
  if (error) return fail(error.status === 400 ? "That email and password don’t match." : "We couldn’t log you in. Please try again.");
  const { data: member } = await serverDb().from("business_members").select("business_id").eq("user_id", session.user.id).limit(1).maybeSingle();
  redirect(safeNext(data.get("next")) ?? (member ? "/dashboard" : (await isAdmin()) ? "/admin" : "/dashboard"));
}

export async function signOut() {
  await (await userDb()).auth.signOut({ scope: "local" });
  redirect("/login");
}

export async function requestReset(data: FormData): Promise<Result> {
  const email = z.email("Enter your email address.").safeParse(data.get("email"));
  if (!email.success) return fail("Enter your email address.", { email: "Enter your email address." });
  if (!(await allow("reset", 5, 3600))) return fail(tooMany);
  const { error } = await (await userDb()).auth.resetPasswordForEmail(email.data, { redirectTo: `${await origin()}/auth/callback` });
  if (error) { console.error("[reset]", error.code, error.message); return fail("We couldn’t send the email right now. Please contact PhirSay and we’ll help you back in."); }
  return done("If that email has an account, a reset link is on its way.");
}

export async function setPassword(data: FormData): Promise<Result> {
  const password = String(data.get("password") ?? "");
  if (password.length < 8) return fail("Use at least 8 characters.", { password: "Use at least 8 characters." });
  const db = await userDb();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return fail("This link has expired. Ask for a new one.");
  const { error } = await db.auth.updateUser({ password });
  if (error) return fail(error.code === "same_password" ? "Choose a password you haven’t used before." : "We couldn’t change the password. Try a longer one.");
  redirect("/dashboard");
}
