import { ActionForm, AreaField, TextField } from "@/components/app/feedback";
import { Badge, PageHead, Panel } from "@/components/app/parts";
import { requireAdmin } from "@/lib/server/auth";
import { serverDb } from "@/lib/server/db";
import { pushReady } from "@/lib/server/notify";
import { appleReady } from "@/lib/server/wallet/apple";
import { googleReady } from "@/lib/server/wallet/google";
import { savePlatform } from "../actions";

export const metadata = { title: "Settings" };
export default async function AdminSettings() {
  await requireAdmin();
  const { data: s } = await serverDb().from("platform_settings").select("payment_instructions, support_email, support_phone, cron_url").single();
  const services = [["Alerts on phones", pushReady], ["Apple Wallet", appleReady], ["Google Wallet", googleReady], ["Automatic messages every 10 minutes", Boolean(s?.cron_url)]] as const;
  return (
    <>
      <PageHead title="Settings" />
      <div className="grid gap-5">
        <Panel title="Payments and support" text="Owners see this on their Billing page."><ActionForm action={savePlatform} submit="Save" className="max-w-2xl"><AreaField name="payment_instructions" label="How to pay" rows={5} maxLength={1000} defaultValue={s?.payment_instructions} placeholder="Bank transfer, JazzCash or Easypaisa details" /><TextField name="support_email" label="Support email" optional type="email" defaultValue={s?.support_email ?? ""} /><TextField name="support_phone" label="Support phone or WhatsApp" optional type="tel" defaultValue={s?.support_phone ?? ""} /></ActionForm></Panel>
        <Panel title="Connected services" text="Set up with the steps in docs/SETUP.md."><ul className="divide-y divide-silver-200 border-y border-silver-200">{services.map(([name, on]) => <li key={name} className="flex items-center justify-between gap-4 py-3"><span>{name}</span><Badge tone={on ? "dark" : "plain"}>{on ? "On" : "Not set up"}</Badge></li>)}</ul></Panel>
      </div>
    </>
  );
}
