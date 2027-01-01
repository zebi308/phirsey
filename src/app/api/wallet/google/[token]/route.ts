import { NextResponse } from "next/server";
import { serverDb } from "@/lib/server/db";
import { getPass } from "@/lib/server/pass";
import { origin } from "@/lib/server/request";
import { googleReady, googleSaveLink } from "@/lib/server/wallet/google";

export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const pass = googleReady ? await getPass((await params).token) : null;
  if (!pass) return new Response("Not found", { status: 404 });
  await serverDb().from("passes").update({ google_saved: true }).eq("id", pass.id);
  return NextResponse.redirect(googleSaveLink(pass, await origin()));
}
