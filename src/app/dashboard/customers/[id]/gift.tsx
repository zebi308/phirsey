"use client";

import { ActionForm, ModalButton, TextField } from "@/components/app/feedback";
import type { Result } from "@/lib/result";

export function GiftButton({ action }: { action: (data: FormData) => Promise<Result> }) {
  return <ModalButton variant="outline" size="sm" label="Gift a reward" title="Gift a reward">{(close) => <ActionForm action={action} submit="Add to their card" onDone={close}><TextField name="title" label="What do they get?" placeholder="One free coffee" maxLength={80} /></ActionForm>}</ModalButton>;
}
