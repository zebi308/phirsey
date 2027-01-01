export type Result<T = undefined> = { ok: true; message?: string; data?: T } | { ok: false; error: string; fields?: Record<string, string> };

const sentences: Record<string, string> = {
  BRANCH_LIMIT: "Your plan’s branch limit is reached. Move to Growth or switch off another branch first.",
  PLAN_COUPON: "Coupons are part of the Growth plan. You can save this as a draft, then move to Growth to publish it.",
  PLAN_SCHEDULE: "Scheduling is part of the Growth plan. You can still send this message now.",
  CARD_TYPE_FIXED: "A card’s type can’t change after it’s created.",
  CARD_HAS_MEMBERS: "Customers already hold this card, so it can’t be deleted. Archive it instead.",
  CARD_CLOSED: "This card isn’t open to new customers.",
  BUSINESS_CLOSED: "This loyalty programme isn’t active right now.",
  PHONE_TAKEN: "This number already has a PhirSay account. Enter your PIN to continue.",
  PIN_FORMAT: "Choose a PIN of exactly 4 digits.",
  PIN_LOCKED: "Too many wrong PINs. Wait 15 minutes, then try again.",
  NOT_FOUND: "We couldn’t find that. It may have been removed.",
  WRONG_TYPE: "That action doesn’t match this type of card.",
  STAMPED_TODAY: "Already stamped today. The next stamp is available tomorrow.",
  BAD_AMOUNT: "Enter the bill amount in rupees.",
  AMOUNT_TOO_SMALL: "This bill is too small to earn a point.",
  JUST_ADDED: "This was added a few seconds ago. Wait 30 seconds if you need to add it again.",
  NOT_ENOUGH_POINTS: "There aren’t enough points for that.",
  COUPON_EXPIRED: "This coupon has expired.",
  COUPON_USED: "This coupon has already been used.",
  REWARD_USED: "This reward has already been given.",
  REWARD_EXPIRED: "This reward has expired.",
  NOT_LATEST: "Only the most recent action can be undone. Scan the card again to refresh it.",
  TOO_LATE: "This is more than 24 hours old, so it can’t be undone.",
  DAILY_LIMIT: "You can send up to 5 messages a day. Try again tomorrow.",
  BAD_TIME: "Choose a time in the next 90 days.",
  INVOICE_CLOSED: "This invoice is already settled.",
  FORBIDDEN: "You don’t have permission to do that.",
};

export const fail = (error: string, fields?: Record<string, string>): { ok: false; error: string; fields?: Record<string, string> } => ({ ok: false, error, fields });
export const done = <T,>(message?: string, data?: T): Result<T> => ({ ok: true, message, data });

/** Turns a database error into a plain sentence. Anything unexpected is logged, not shown. */
export function dbFail(error: { message: string; code?: string }) {
  const known = sentences[error.message];
  if (known) return fail(known);
  if (error.code === "42501") return fail(sentences.FORBIDDEN!);
  console.error("[database]", error.code, error.message);
  return fail("Something went wrong on our side. Nothing was changed. Please try again.");
}

/** Collects the first message for each field from a zod check. */
export function fieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const fields: Record<string, string> = {};
  for (const issue of issues) fields[String(issue.path[0] ?? "form")] ??= issue.message;
  return fail(issues[0]?.message ?? "Check the form.", fields);
}
