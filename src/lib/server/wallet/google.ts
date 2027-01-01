import "server-only";
import { createSign } from "node:crypto";
import { levelsOf } from "@/lib/cards";
import { showCode } from "@/lib/format";
import { logoUrl, placesOf, readyRewards, type Pass } from "../pass";

/*
 * Google Wallet. Needs an issuer account and a service account key.
 * GOOGLE_WALLET_KEY is the key's JSON file, base64 encoded.
 */
const issuer = process.env.GOOGLE_WALLET_ISSUER_ID;
const key = (() => { try { return JSON.parse(Buffer.from(process.env.GOOGLE_WALLET_KEY ?? "", "base64").toString()) as { client_email: string; private_key: string }; } catch { return null; } })();
export const googleReady = Boolean(issuer && key?.client_email && key.private_key);

const part = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
function sign(claims: object) {
  const body = `${part({ alg: "RS256", typ: "JWT" })}.${part(claims)}`;
  return `${body}.${createSign("RSA-SHA256").update(body).sign(key!.private_key, "base64url")}`;
}
const hex = { burgundy: "#9a213d", ink: "#18181b", silver: "#cbcfd5" };
const text = (value: string) => ({ defaultValue: { language: "en-GB", value } });
const objectId = (pass: Pass) => `${issuer}.pass-${pass.id}`;

function classOf(pass: Pass, site: string) {
  return {
    id: `${issuer}.card-${pass.card.id}`, issuerName: pass.business.name, programName: pass.card.name, reviewStatus: "UNDER_REVIEW",
    hexBackgroundColor: hex[pass.card.tone as keyof typeof hex], programLogo: { sourceUri: { uri: logoUrl(pass.business.logo_path) ?? `${site}/opengraph-image.png` }, contentDescription: text(pass.business.name) },
    // Google shows a "nearby" notice when someone holding the card comes close to one of these.
    merchantLocations: placesOf(pass),
  };
}
function objectOf(pass: Pass, site: string) {
  const { card } = pass;
  const ready = readyRewards(pass.rewards);
  const next = levelsOf(card).find((l) => l.points > pass.points);
  return {
    id: objectId(pass), classId: `${issuer}.card-${card.id}`, state: "ACTIVE", accountId: pass.code, accountName: pass.customer.name,
    loyaltyPoints: card.type === "stamp" ? { label: "Stamps", balance: { string: `${pass.stamps}/${card.goal}` } } : card.type === "points" ? { label: "Points", balance: { int: pass.points } } : { label: "Uses left", balance: { int: Math.max(0, card.use_limit! - pass.uses) } },
    textModulesData: [
      { id: "reward", header: "Reward", body: card.type === "points" ? (next ? `${next.reward} at ${next.points} points` : "Ready to spend") : card.reward },
      ...(ready.length ? [{ id: "ready", header: "Ready now", body: ready.map((r) => r.title).join(", ") }] : []),
    ],
    barcode: { type: "QR_CODE", value: `phirsay:${pass.scan_token}`, alternateText: showCode(pass.code) },
    linksModuleData: { uris: [{ id: "web", uri: `${site}/card/${pass.token}`, description: "Your card online" }] },
  };
}

export function googleSaveLink(pass: Pass, site: string) {
  const token = sign({ iss: key!.client_email, aud: "google", typ: "savetowallet", iat: Math.floor(Date.now() / 1000), origins: [site], payload: { loyaltyClasses: [classOf(pass, site)], loyaltyObjects: [objectOf(pass, site)] } });
  return `https://pay.google.com/gp/v/save/${token}`;
}

let access: { token: string; until: number } | undefined;
async function accessToken() {
  if (access && access.until > Date.now()) return access.token;
  const now = Math.floor(Date.now() / 1000);
  const assertion = sign({ iss: key!.client_email, scope: "https://www.googleapis.com/auth/wallet_object.issuer", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 });
  const response = await fetch("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }), signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Google sign-in answered ${response.status}`);
  access = { token: ((await response.json()) as { access_token: string }).access_token, until: Date.now() + 50 * 60000 };
  return access.token;
}
async function call(method: string, path: string, body: object) {
  const response = await fetch(`https://walletobjects.googleapis.com/walletobjects/v1/${path}`, { method, headers: { Authorization: `Bearer ${await accessToken()}`, "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) });
  if (!response.ok && response.status !== 404) throw new Error(`Google Wallet answered ${response.status}`);
}
/** Sends a card's new branch locations to everyone who saved it. */
export async function updateGooglePlaces(pass: Pass, site: string) {
  const { id, ...rest } = classOf(pass, site);
  await call("PATCH", `loyaltyClass/${id}`, rest);
}
/** Refreshes the saved card. Google decides how the lock-screen notice is worded. */
export async function updateGoogle(pass: Pass, site: string, message?: string) {
  if (!googleReady || !pass.google_saved) return;
  await call("PATCH", `loyaltyObject/${objectId(pass)}`, objectOf(pass, site));
  if (message) await call("POST", `loyaltyObject/${objectId(pass)}/addMessage`, { message: { header: pass.business.name, body: message, messageType: "TEXT_AND_NOTIFY" } });
}
