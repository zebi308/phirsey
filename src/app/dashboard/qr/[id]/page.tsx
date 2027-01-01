import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { PageHead, type Query } from "@/components/app/parts";
import { PrintButton } from "@/components/app/qr-tools";
import { Logo } from "@/components/brand/logo";
import { cardPromise } from "@/lib/cards";
import { requireMember } from "@/lib/server/auth";
import { userDb } from "@/lib/server/db";
import { logoUrl } from "@/lib/server/pass";
import { scanOrigin } from "@/lib/server/request";

export const metadata = { title: "Print kit" };
const kinds = [{ id: "poster", label: "Poster, A4" }, { id: "counter", label: "Counter signs, 2 per page" }, { id: "stickers", label: "Stickers, 12 per page" }] as const;

const Code = ({ svg, className }: { svg: string; className: string }) => <div className={`leaf-md bg-white p-[6%] [&>svg]:w-full ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
function Name({ name, logo, className }: { name: string; logo: string | null; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <div className="flex flex-col items-center gap-3">{logo && <img src={logo} alt="" className="leaf-sm size-20 bg-white object-contain p-1" />}<p className={`break-words font-display font-extrabold leading-tight tracking-tight ${className}`}>{name}</p></div>;
}

export default async function PrintKit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Query> }) {
  const m = await requireMember();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data: qr } = await (await userDb()).from("qr_codes").select("code, label, card:cards!inner(*)").eq("id", id).eq("business_id", m.business.id).maybeSingle();
  if (!qr) notFound();
  const chosen = (await searchParams).kind;
  const size = kinds.find((k) => k.id === chosen)?.id ?? "poster";
  const svg = await QRCode.toString(`${await scanOrigin()}/c/${qr.code}`, { type: "svg", margin: 0, errorCorrectionLevel: "Q", color: { dark: "#0f0f11" } });
  const logo = logoUrl(m.business.logo_path);
  const copies = { poster: 1, counter: 2, stickers: 12 }[size];
  return (
    <>
      <div className="print:hidden"><PageHead back={{ href: "/dashboard/qr", label: "QR codes" }} title={`Print kit: ${qr.label}`} text="Print on A4 at 100%. In the print window, turn on background graphics." action={<PrintButton />} />
        <nav aria-label="Sizes" className="mb-6 flex flex-wrap gap-2">{kinds.map((k) => <Link key={k.id} href={`?kind=${k.id}`} replace aria-current={size === k.id ? "page" : undefined} className={`leaf-xs inline-flex min-h-11 items-center px-4 font-bold ${size === k.id ? "bg-ink text-white" : "ring-1 ring-inset ring-ink/25 hover:ring-ink"}`}>{k.label}</Link>)}</nav></div>
      <div className="print-sheet mx-auto aspect-[210/297] w-full max-w-[210mm] overflow-clip bg-white shadow-card [print-color-adjust:exact]">
        {size === "poster" && <div className="flex h-full flex-col items-center justify-between bg-ink p-[8%] text-center text-white"><Name name={m.business.name} logo={logo} className="text-5xl" /><div><p className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">Har visit par kuch khaas.</p><p className="mt-4 text-xl text-silver sm:text-2xl">{cardPromise(qr.card)}</p></div><Code svg={svg} className="w-[52%]" /><div><p className="font-display text-2xl font-bold sm:text-3xl">Scan to get your card</p><p className="mt-1 text-lg text-silver">Free, with no app to download</p></div><Logo className="h-16" /></div>}
        {size === "counter" && <div className="grid h-full grid-rows-2">{Array.from({ length: copies }, (_, i) => <div key={i} className="flex items-center gap-[6%] border-b border-dashed border-silver bg-burgundy p-[6%] text-white last:border-0"><div className="flex-1"><Name name={m.business.name} logo={logo} className="text-3xl" /><p className="mt-5 text-center font-display text-3xl font-extrabold leading-tight">Scan to get your card</p><p className="mt-2 text-center text-lg">{cardPromise(qr.card)}</p><p className="mt-4 text-center text-white/85">Powered by PhirSay</p></div><Code svg={svg} className="w-[44%]" /></div>)}</div>}
        {size === "stickers" && <div className="grid h-full grid-cols-3 grid-rows-4 gap-[1.5%] p-[3%]">{Array.from({ length: copies }, (_, i) => <div key={i} className="leaf-sm flex flex-col items-center justify-center gap-2 border border-silver p-2 text-center"><p className="line-clamp-1 font-display font-extrabold">{m.business.name}</p><Code svg={svg} className="w-3/5 !p-0" /><p className="text-sm font-bold text-burgundy">Scan for your card</p></div>)}</div>}
      </div>
    </>
  );
}
