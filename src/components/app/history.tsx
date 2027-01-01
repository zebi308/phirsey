import { plural } from "@/lib/format";

type Row = { kind: string; points_delta: number; amount: number | null; note: string | null; reward_id: string | null };
export const historyText = (t: Row) =>
  t.kind === "stamp" ? (t.reward_id ? "Stamp added, card full" : "Stamp added") : t.kind === "points" ? `${plural(t.points_delta, "point")} added${t.amount ? ` for Rs ${Number(t.amount).toLocaleString("en-US")}` : ""}` : t.kind === "coupon" ? `Coupon used: ${t.note}` : `Reward given: ${t.note}`;
export const historyColumns = "id, kind, points_delta, amount, note, reward_id, created_at, undone_at, customer:customers(name), staff(name), branch:branches(name), card:cards(name), membership:passes!inner(membership_id)" as const;
