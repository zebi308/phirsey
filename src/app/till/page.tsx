import { LockTill, PinPad, Till } from "@/components/app/till";
import { Logo } from "@/components/brand/logo";
import { isOpen } from "@/lib/server/auth";
import { serverDb } from "@/lib/server/db";
import { accessOf, getDevice, getOperator } from "@/lib/server/till";

export default async function TillPage() {
  const device = await getDevice();
  const who = device && (await getOperator("device"));
  const open = device && isOpen(await accessOf(device.business_id));
  const { data: staff } = device && !who ? await serverDb().from("staff").select("id, name, job").eq("business_id", device.business_id).eq("active", true).order("name") : { data: [] };
  return (
    <>
      <header className="bg-ink text-white"><div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-4 px-4"><Logo priority className="h-11" />{device && <p className="min-w-0 flex-1 truncate text-right"><span className="font-bold">{who ? who.name : device.business.name}</span><span className="text-mist">, {device.branch?.name ?? device.name}</span></p>}{who && <LockTill />}</div></header>
      <main id="main" className="px-4 py-7">
        {!device ? <div className="mx-auto max-w-md"><h1 className="font-display text-3xl font-extrabold tracking-tight">This device isn’t connected</h1><p className="lead mt-3 text-slate">The owner can connect it from the dashboard: open Team, add a till device, then scan the code shown there with this phone or tablet.</p></div>
          : !open ? <div className="mx-auto max-w-md"><h1 className="font-display text-3xl font-extrabold tracking-tight">The till is paused</h1><p className="lead mt-3 text-slate">This business’s plan isn’t active. The owner can sort this out under Billing in the dashboard. No stamps have been lost.</p></div>
          : who ? <><h1 className="sr-only">Till</h1><Till mode="device" canStamp={who.canStamp} canRedeem={who.canRedeem} /></> : <PinPad staff={staff ?? []} />}
      </main>
    </>
  );
}
