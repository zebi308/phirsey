import type { Tables } from "./database.types";

export type Card = Tables<"cards">;
export type Level = { points: number; reward: string };
export type CardType = "stamp" | "points" | "coupon";
export const cardTypes: { id: CardType; label: string; text: string }[] = [
  { id: "stamp", label: "Stamp card", text: "One stamp per visit, and a reward when the card is full." },
  { id: "points", label: "Points card", text: "Points from the bill amount, spent on rewards you choose." },
  { id: "coupon", label: "Coupon", text: "An offer that can be used a set number of times." },
];
export const typeLabel = (type: string) => cardTypes.find((t) => t.id === type)?.label ?? type;
export const levelsOf = (card: { levels: unknown }) => [...((card.levels ?? []) as Level[])].sort((a, b) => a.points - b.points);

/** One short line that explains the card. */
export function cardPromise(card: Pick<Card, "type" | "goal" | "reward" | "rupees_per_point" | "levels" | "use_limit">) {
  if (card.type === "stamp") return `${card.reward} after ${card.goal} stamps`;
  if (card.type === "points") { const first = levelsOf(card)[0]; return `1 point for every Rs ${card.rupees_per_point}${first ? `. ${first.reward} at ${first.points} points` : ""}`; }
  return `${card.reward}, ${card.use_limit === 1 ? "one use" : `${card.use_limit} uses`}`;
}

export const segments = [
  { id: "new", label: "New", text: "Joined in the last 30 days" },
  { id: "regular", label: "Regular", text: "4 or more visits, seen in the last 30 days" },
  { id: "active", label: "Active", text: "Seen in the last 30 days" },
  { id: "at_risk", label: "At risk", text: "Not seen for 30 to 90 days" },
  { id: "lost", label: "Lost", text: "Not seen for over 90 days" },
] as const;
export const segmentLabel = (id: string | null) => segments.find((s) => s.id === id)?.label ?? "–";
