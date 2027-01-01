import "server-only";
import { createHash } from "node:crypto";
import { networkInterfaces } from "node:os";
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

/** For QR codes. A phone can't open "localhost", so while developing they use this computer's address on the Wi-Fi. */
export async function scanOrigin() {
  const site = new URL(await origin());
  if (process.env.NODE_ENV === "development" && site.hostname === "localhost") {
    const wifi = Object.values(networkInterfaces()).flat().find((n) => n?.family === "IPv4" && !n.internal && /^(192\.168|10|172\.(1[6-9]|2\d|3[01]))\./.test(n.address));
    if (wifi) site.hostname = wifi.address;
  }
  return site.origin;
}
