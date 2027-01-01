const zone = "Asia/Karachi";
const day = new Intl.DateTimeFormat("en-GB", { timeZone: zone, day: "numeric", month: "short", year: "numeric" });
const time = new Intl.DateTimeFormat("en-GB", { timeZone: zone, day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });
const iso = new Intl.DateTimeFormat("en-CA", { timeZone: zone });

export const formatDate = (value: string | Date | null) => (value ? day.format(new Date(value)) : "–");
export const formatDateTime = (value: string | Date | null) => (value ? time.format(new Date(value)) : "–");
/** Today (or any moment) as YYYY-MM-DD in Pakistan. */
export const localDay = (value: Date = new Date()) => iso.format(value);
export const addDays = (isoDay: string, days: number) => new Date(Date.parse(`${isoDay}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10);
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;
export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
/** K7M4QX becomes K7M-4QX, which is easier to read aloud. */
export const showCode = (code: string) => `${code.slice(0, 3)}-${code.slice(3)}`;
export const showPhone = (phone: string | null) => (phone?.startsWith("+92") ? `0${phone.slice(3, 6)} ${phone.slice(6)}` : phone ?? "–");

export function ago(value: string | null) {
  if (!value) return "Never";
  const minutes = Math.floor((Date.now() - Date.parse(value)) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 60 * 24) return plural(Math.floor(minutes / 60), "hour") + " ago";
  const days = Math.floor(minutes / 1440);
  return days < 31 ? plural(days, "day") + " ago" : formatDate(value);
}
