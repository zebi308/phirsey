import { getPass } from "@/lib/server/pass";
import { origin } from "@/lib/server/request";
import { applePass, appleReady } from "@/lib/server/wallet/apple";

export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const pass = appleReady ? await getPass((await params).token) : null;
  if (!pass) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(await applePass(pass, await origin())), { headers: { "Content-Type": "application/vnd.apple.pkpass", "Content-Disposition": `attachment; filename="${pass.business.slug}.pkpass"`, "Cache-Control": "no-store" } });
}
