import QRCode from "qrcode";
import { CopyButton } from "@/components/app/feedback";
import { Empty, PageHead, Panel } from "@/components/app/parts";
import { DeleteQr, DownloadSvg, QrForm } from "@/components/app/qr-tools";
import { ButtonLink } from "@/components/ui/button";
import { ago, plural } from "@/lib/format";
import { requireMember } from "@/lib/server/auth";
import { userDb } from "@/lib/server/db";
import { scanOrigin } from "@/lib/server/request";

export const metadata = { title: "QR codes" };
export default async function QrCodes() {
  const m = await requireMember();
  const db = await userDb();
  const b = m.business.id;
  const [{ data: codes }, { data: cards }, { data: branches }, site] = await Promise.all([
    db.from("qr_codes").select("*, card:cards!inner(name, status), branch:branches(name)").eq("business_id", b).order("created_at"), db.from("cards").select("id, name").eq("business_id", b).neq("status", "archived").order("created_at"), db.from("branches").select("id, name").eq("business_id", b).order("created_at"), scanOrigin(),
  ]);
  const list = await Promise.all((codes ?? []).map(async (c) => ({ ...c, url: `${site}/c/${c.code}`, svg: await QRCode.toString(`${site}/c/${c.code}`, { type: "svg", margin: 1, errorCorrectionLevel: "Q", color: { dark: "#0f0f11" } }) })));
  return (
    <>
      <PageHead title="QR codes" text="Customers scan one of these once, to join. After that they show their own card." action={m.canEdit && Boolean(cards?.length) && <QrForm cards={cards!} branches={branches ?? []} />} />
      {list.length === 0 && <Empty title="No QR codes yet" text="Publish a card and its QR code appears here, ready to print." action={<ButtonLink href="/dashboard/cards" size="sm">Go to cards</ButtonLink>} />}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {list.map((c) => (
          <Panel key={c.id}><div className="flex flex-wrap gap-6">
            <div role="img" aria-label={`QR code: ${c.label}`} className="w-36 shrink-0 self-start [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: c.svg }} />
            <div className="min-w-0 flex-1 basis-52"><h2 className="break-words font-display text-xl font-bold">{c.label}</h2><p className="text-slate">{c.card.name}{c.branch && `, ${c.branch.name}`}</p>{c.card.status !== "live" && <p className="mt-1 font-medium text-burgundy">This card isn’t live, so people can’t join yet.</p>}<p className="mt-1 text-sm text-slate">{c.scans ? `${plural(c.scans, "scan")}, last ${ago(c.last_scan_at).toLowerCase()}` : "Not scanned yet"}</p>
              <div className="mt-4 flex flex-wrap gap-2"><ButtonLink href={`/dashboard/qr/${c.id}`} size="sm">Print kit</ButtonLink><DownloadSvg svg={c.svg} name={`${m.business.slug}-${c.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} /><CopyButton text={c.url} />{m.canEdit && <><QrForm qr={c} cards={cards?.some((x) => x.id === c.card_id) ? cards : [...(cards ?? []), { id: c.card_id, name: c.card.name }]} branches={branches ?? []} /><DeleteQr id={c.id} /></>}</div>
            </div>
          </div></Panel>
        ))}
      </div>
    </>
  );
}
