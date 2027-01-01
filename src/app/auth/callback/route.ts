import { NextResponse, type NextRequest } from "next/server";
import { userDb } from "@/lib/server/db";
import { origin } from "@/lib/server/request";

/** Where password links land. They can carry a code (same browser) or a token hash (any browser). */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const hash = request.nextUrl.searchParams.get("token_hash");
  const db = await userDb();
  const { error } = code ? await db.auth.exchangeCodeForSession(code) : hash ? await db.auth.verifyOtp({ type: "recovery", token_hash: hash }) : { error: new Error("missing") };
  return NextResponse.redirect(`${await origin()}${error ? "/login?problem=link" : "/reset-password"}`);
}
