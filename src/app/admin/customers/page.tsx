import { ActionForm, TextField } from "@/components/app/feedback";
import { PageHead, Panel } from "@/components/app/parts";
import { requireAdmin } from "@/lib/server/auth";
import { resetPin } from "../actions";

export const metadata = { title: "Customer help" };
export default async function CustomerHelp() {
  await requireAdmin();
  return <><PageHead title="Customer help" text="For people who can’t open their cards because they forgot their PIN." /><Panel title="Set a new PIN" text="Only do this after you’ve checked the person owns the number, for example by calling it. Each reset is recorded."><ActionForm action={resetPin} submit="Set new PIN" className="max-w-md"><TextField name="phone" label="Their mobile number" type="tel" placeholder="0300 1234567" autoComplete="off" /><TextField name="pin" label="New 4-digit PIN" inputMode="numeric" maxLength={4} autoComplete="off" className="max-w-40" hint="Tell them to change it once they’re in." /></ActionForm></Panel></>;
}
