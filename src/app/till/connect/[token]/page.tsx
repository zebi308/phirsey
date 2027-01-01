import { ConnectDevice } from "@/components/app/till";
import { Logo } from "@/components/brand/logo";

export default async function ConnectPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <>
      <header className="flex h-16 items-center bg-ink px-4"><Logo priority className="h-11" /></header>
      <main id="main" className="mx-auto max-w-md px-4 py-10"><h1 className="font-display text-3xl font-extrabold tracking-tight">Use this device as your till?</h1><p className="lead mb-7 mt-3 text-slate">Staff will sign in here with their own PIN. This link works once.</p><ConnectDevice token={token} /></main>
    </>
  );
}
