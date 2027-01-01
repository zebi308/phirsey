import { timingSafeEqual } from "node:crypto";
import { serverDb } from "@/lib/server/db";
import { deliverWaiting } from "@/lib/server/notify";
import { origin } from "@/lib/server/request";

export const maxDuration = 60;

/** Called every few minutes by the database. Creates due messages, then sends them to phones. */
export async function POST(request: Request) {
  const secret = Buffer.from(`Bearer ${process.env.CRON_SECRET ?? ""}`);
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  if (!process.env.CRON_SECRET || given.length !== secret.length || !timingSafeEqual(given, secret)) return new Response("Not allowed", { status: 401 });
  const { data, error } = await serverDb().rpc("run_scheduled");
  if (error) { console.error("[cron]", error.message); return Response.json({ ok: false }, { status: 500 }); }
  return Response.json({ ok: true, created: data, delivered: await deliverWaiting(await origin()) });
}
