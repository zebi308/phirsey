import "server-only";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { serverDb } from "./db";
import { sha256 } from "./request";

const COOKIE = "phirsay_customer";
const YEAR = 60 * 60 * 24 * 365;

export async function startCustomerSession(customerId: string) {
  const token = randomBytes(32).toString("hex");
  const { error } = await serverDb().from("customer_sessions").insert({ customer_id: customerId, token_hash: sha256(token), expires_at: new Date(Date.now() + YEAR * 1000).toISOString() });
  if (error) throw error;
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: YEAR });
}

export const getCustomer = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const { data } = await serverDb().from("customer_sessions").select("customer:customers!inner(id, name, phone, birthday)").eq("token_hash", sha256(token)).gt("expires_at", new Date().toISOString()).maybeSingle();
  return data?.customer ?? null;
});

export async function endCustomerSession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) await serverDb().from("customer_sessions").delete().eq("token_hash", sha256(token));
  store.delete(COOKIE);
}
