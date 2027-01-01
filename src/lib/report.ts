export type Report = {
  visits: number; visits_before: number; active: number; active_before: number; joined: number; joined_before: number; redeemed: number; redeemed_before: number;
  stamps: number; spend: number; returning: number; owed: number;
  daily: { day: string; visits: number; joined: number }[];
  hours: { dow: number; hour: number; n: number }[];
  cards: { id: string; name: string; type: string; status: string; members: number; visits: number; redeemed: number }[];
  segments: Record<string, number>;
  retention: { month: string; joined: number; returned: number }[];
};
const at = (day: string) => new Date(`${day}T12:00:00Z`);
export const dayPoint = (day: string, value: number) => ({ value, label: at(day).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }), short: at(day).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) });
