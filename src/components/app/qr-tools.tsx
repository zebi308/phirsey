"use client";

import { Download, Printer } from "lucide-react";
import { deleteQr, saveQr } from "@/app/dashboard/actions";
import { Button } from "@/components/ui/button";
import { ActionForm, ConfirmButton, ModalButton, SelectField, TextField } from "./feedback";

type Option = { id: string; name: string };
type Qr = { id: string; label: string; card_id: string; branch_id: string | null };

export function QrForm({ qr, cards, branches }: { qr?: Qr; cards: Option[]; branches: Option[] }) {
  return (
    <ModalButton size="sm" variant={qr ? "outline" : "primary"} label={qr ? "Edit" : "New QR code"} title={qr ? "Edit QR code" : "New QR code"}>
      {(close) => (
        <ActionForm action={saveQr.bind(null, qr?.id ?? null)} submit={qr ? "Save" : "Create"} onDone={close}>
          <TextField name="label" label="Name" defaultValue={qr?.label} placeholder="Counter, table 4 or window" maxLength={40} hint="So you can tell which one works best." />
          <SelectField name="card_id" label="Card it gives" defaultValue={qr?.card_id}>{cards.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</SelectField>
          <SelectField name="branch_id" label="Branch" optional defaultValue={qr?.branch_id ?? ""}><option value="">Any branch</option>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</SelectField>
        </ActionForm>
      )}
    </ModalButton>
  );
}
export function DeleteQr({ id }: { id: string }) {
  return <ConfirmButton label="Delete" title="Delete this QR code?" text="Any printed copies stop working straight away. To change where it leads, edit it instead." confirm="Delete for good" action={deleteQr.bind(null, id)} />;
}
export function PrintButton() { return <Button size="sm" onClick={() => window.print()}><Printer aria-hidden className="size-4" />Print</Button>; }
export function DownloadSvg({ svg, name }: { svg: string; name: string }) {
  return <Button variant="outline" size="sm" onClick={() => {
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    const a = document.createElement("a");
    a.href = url; a.download = `${name}.svg`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }}><Download aria-hidden className="size-4" />Download</Button>;
}
