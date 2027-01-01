import { serverDb } from "@/lib/server/db";
import { getPassById } from "@/lib/server/pass";
import { origin } from "@/lib/server/request";
import { applePass, appleReady } from "@/lib/server/wallet/apple";

/*
 * The web service Apple Wallet calls (its paths are fixed by Apple):
 *   POST/DELETE devices/{device}/registrations/{passType}/{serial}
 *   GET         devices/{device}/registrations/{passType}?passesUpdatedSince=
 *   GET         passes/{passType}/{serial}
 *   POST        log
 */
type Context = { params: Promise<{ path: string[] }> };
const uuid = /^[0-9a-f-]{36}$/;
const status = (code: number) => new Response(null, { status: code });

async function authorised(request: Request, serial: string | undefined) {
  if (!appleReady || !serial || !uuid.test(serial)) return null;
  const pass = await getPassById(serial);
  return pass && request.headers.get("authorization") === `ApplePass ${pass.apple_auth}` ? pass : null;
}

export async function GET(request: Request, { params }: Context) {
  const { path } = await params;
  if (path[0] === "passes") {
    const pass = await authorised(request, path[2]);
    if (!pass) return status(401);
    const since = Date.parse(request.headers.get("if-modified-since") ?? "");
    if (since && Math.floor(Date.parse(pass.updated_at) / 1000) * 1000 <= since) return status(304);
    return new Response(new Uint8Array(await applePass(pass, await origin())), { headers: { "Content-Type": "application/vnd.apple.pkpass", "Last-Modified": new Date(pass.updated_at).toUTCString() } });
  }
  if (path[0] === "devices" && path[2] === "registrations" && appleReady) {
    const since = new URL(request.url).searchParams.get("passesUpdatedSince");
    const { data } = await serverDb().from("apple_registrations").select("pass:passes!inner(id, updated_at)").eq("device_id", path[1]!);
    const changed = (data ?? []).map((d) => d.pass).filter((p) => !since || Date.parse(p.updated_at) > Number(since));
    if (!changed.length) return status(204);
    return Response.json({ serialNumbers: changed.map((p) => p.id), lastUpdated: String(Math.max(...changed.map((p) => Date.parse(p.updated_at)))) });
  }
  return status(404);
}
export async function POST(request: Request, { params }: Context) {
  const { path } = await params;
  if (path[0] === "log") return status(200);
  const pass = path[0] === "devices" && path[2] === "registrations" ? await authorised(request, path[4]) : null;
  if (!pass) return status(401);
  const body = (await request.json().catch(() => null)) as { pushToken?: unknown } | null;
  if (typeof body?.pushToken !== "string" || !/^[0-9a-f]{32,200}$/i.test(body.pushToken)) return status(400);
  const db = serverDb();
  const { data: known } = await db.from("apple_registrations").select("device_id").eq("device_id", path[1]!).eq("pass_id", pass.id).maybeSingle();
  await db.from("apple_registrations").upsert({ device_id: path[1]!, pass_id: pass.id, push_token: body.pushToken });
  return status(known ? 200 : 201);
}
export async function DELETE(request: Request, { params }: Context) {
  const { path } = await params;
  const pass = await authorised(request, path[4]);
  if (!pass) return status(401);
  await serverDb().from("apple_registrations").delete().eq("device_id", path[1]!).eq("pass_id", pass.id);
  return status(200);
}
