import "server-only";
import { connect } from "node:http2";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PKPass } from "passkit-generator";
import sharp from "sharp";
import { levelsOf } from "@/lib/cards";
import { firstName, plural, showCode } from "@/lib/format";
import { serverDb } from "../db";
import { lastMessages, logoUrl, placesOf, readyRewards, type Pass } from "../pass";

/*
 * Apple Wallet. Needs a Pass Type ID certificate from an Apple Developer account.
 * Until the APPLE_* settings exist, `appleReady` is false and the button stays hidden.
 */
const env = process.env;
const pem = (value?: string) => (value ? Buffer.from(value, "base64") : undefined);
export const appleReady = Boolean(env.APPLE_PASS_TYPE_ID && env.APPLE_TEAM_ID && env.APPLE_WWDR_CERT && env.APPLE_PASS_CERT && env.APPLE_PASS_KEY);

const colours = {
  burgundy: { backgroundColor: "rgb(154,33,61)", foregroundColor: "rgb(255,255,255)", labelColor: "rgb(243,223,228)" },
  ink: { backgroundColor: "rgb(24,24,27)", foregroundColor: "rgb(255,255,255)", labelColor: "rgb(203,207,213)" },
  silver: { backgroundColor: "rgb(203,207,213)", foregroundColor: "rgb(15,15,17)", labelColor: "rgb(84,86,93)" },
};
const clear = { r: 0, g: 0, b: 0, alpha: 0 };
let icons: Promise<Record<string, Buffer>> | undefined;
async function brandIcons() {
  const svg = await readFile(path.join(process.cwd(), "src/app/icon.svg"));
  const at = (n: number) => sharp(svg, { density: 300 }).resize(n, n).png().toBuffer();
  return { "icon.png": await at(29), "icon@2x.png": await at(58), "icon@3x.png": await at(87) };
}
async function shopLogo(pass: Pass): Promise<Record<string, Buffer>> {
  const url = logoUrl(pass.business.logo_path);
  if (!url) return {};
  try {
    const image = Buffer.from(await (await fetch(url, { signal: AbortSignal.timeout(5000) })).arrayBuffer());
    const at = (n: number) => sharp(image).resize(n * 3, n, { fit: "inside", background: clear }).png().toBuffer();
    return { "logo.png": await at(50), "logo@2x.png": await at(100), "logo@3x.png": await at(150) };
  } catch { return {}; }
}

export async function applePass(pass: Pass, site: string) {
  const { card, business, customer } = pass;
  const ready = readyRewards(pass.rewards);
  const [news] = await lastMessages(pass.membership.id, 1);
  const files = { ...(await (icons ??= brandIcons())), ...(await shopLogo(pass)) };
  const out = new PKPass(files, { wwdr: pem(env.APPLE_WWDR_CERT)!, signerCert: pem(env.APPLE_PASS_CERT)!, signerKey: pem(env.APPLE_PASS_KEY)!, signerKeyPassphrase: env.APPLE_PASS_KEY_PASSPHRASE }, {
    formatVersion: 1, passTypeIdentifier: env.APPLE_PASS_TYPE_ID!, teamIdentifier: env.APPLE_TEAM_ID!, serialNumber: pass.id, organizationName: business.name,
    description: `${business.name} loyalty card`, logoText: business.name, ...colours[card.tone as keyof typeof colours],
    ...(site.startsWith("https://") ? { webServiceURL: `${site}/api/apple/`, authenticationToken: pass.apple_auth } : {}),
  });
  out.type = "storeCard";
  const level = levelsOf(card).find((l) => l.points > pass.points);
  if (card.type === "stamp") {
    out.headerFields.push({ key: "stamps", label: "STAMPS", value: `${pass.stamps}/${card.goal}`, changeMessage: "You now have %@ stamps" });
    out.primaryFields.push({ key: "progress", label: "NEXT REWARD", value: `${card.goal! - pass.stamps} to go` });
    out.secondaryFields.push({ key: "reward", label: "REWARD", value: card.reward ?? "" });
  } else if (card.type === "points") {
    out.headerFields.push({ key: "points", label: "POINTS", value: pass.points, changeMessage: "You now have %@ points" });
    out.primaryFields.push({ key: "progress", label: "NEXT REWARD", value: level ? `${level.points - pass.points} to go` : "Ready to spend" });
    if (level) out.secondaryFields.push({ key: "reward", label: "REWARD", value: level.reward });
  } else {
    out.primaryFields.push({ key: "offer", label: "YOUR OFFER", value: card.reward ?? "" });
    out.secondaryFields.push({ key: "left", label: "USES LEFT", value: Math.max(0, card.use_limit! - pass.uses) });
  }
  out.auxiliaryFields.push({ key: "name", label: "NAME", value: firstName(customer.name) });
  out.auxiliaryFields.push({ key: "ready", label: "READY NOW", value: ready.length ? ready.map((r) => r.title).join(", ") : "–", changeMessage: "Your reward is ready: %@" });
  out.backFields.push({ key: "news", label: "Latest message", value: news?.body ?? "No messages yet.", changeMessage: "%@" });
  out.backFields.push({ key: "web", label: "Your card online", value: `${site}/card/${pass.token}` });
  if (card.terms) out.backFields.push({ key: "terms", label: "Terms", value: card.terms });
  // iPhones show the card on the lock screen near these places, with this line under it.
  const left = card.type === "stamp" ? `${plural(card.goal! - pass.stamps, "stamp")} to go.` : card.type === "points" ? (level ? `${plural(level.points - pass.points, "point")} to go.` : "Your points are ready to spend.") : pass.uses < card.use_limit! ? "Your offer is ready to use." : "";
  const near = `You’re near ${business.name}. ${ready.length ? `${ready[0]!.title} is ready for you.` : left}`.trim();
  const places = placesOf(pass);
  if (places.length) out.setLocations(...places.map((p) => ({ ...p, relevantText: near })));
  out.setBarcodes({ format: "PKBarcodeFormatQR", message: `phirsay:${pass.scan_token}`, messageEncoding: "iso-8859-1", altText: showCode(pass.code) });
  return out.getAsBuffer();
}

/** Tells iPhones holding this card to fetch the new version. Apple wants an empty message. */
export async function pushApple(passIds: string[]) {
  if (!appleReady) return;
  const { data } = await serverDb().from("apple_registrations").select("push_token").in("pass_id", passIds);
  if (!data?.length) return;
  const session = connect("https://api.push.apple.com", { cert: pem(env.APPLE_PASS_CERT), key: pem(env.APPLE_PASS_KEY), passphrase: env.APPLE_PASS_KEY_PASSPHRASE });
  session.on("error", (e) => console.error("[apple push]", e.message));
  await Promise.all(data.map(({ push_token }) => new Promise<void>((resolve) => {
    const request = session.request({ ":method": "POST", ":path": `/3/device/${push_token}`, "apns-topic": env.APPLE_PASS_TYPE_ID! });
    request.setTimeout(8000, () => request.close());
    request.on("response", (h) => { if (h[":status"] === 410) void serverDb().from("apple_registrations").delete().eq("push_token", push_token).then(() => {}); });
    request.on("error", () => resolve()); request.on("close", () => resolve()); request.resume();
    request.end("{}");
  })));
  session.close();
}
