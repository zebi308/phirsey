import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { serverDb } from "./db";

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

/** True while the caller is under the limit. IP addresses are only kept as a hash, and only briefly. */
export async function allow(action: string, max: number, seconds: number, who?: string) {
  const h = await headers();
  const ip = who ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const { data, error } = await serverDb().rpc("hit_rate_limit", { p_key: `${action}:${sha256(ip + (process.env.CRON_SECRET ?? "")).slice(0, 32)}`, p_max: max, p_seconds: seconds });
  return error ? true : Boolean(data);
}
export const tooMany = "Too many tries. Wait a few minutes, then try again.";

/** The address people are using right now, so QR codes and links always point at the right site. */
export async function origin() {
  const fixed = process.env.NEXT_PUBLIC_SITE_URL;
  if (fixed) return fixed.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  return `${h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")}://${host}`;
}
