"use client";

import { qr } from "@/content/product";
import { Icon } from "@/components/ui/Icon";
import { PrimaryButton } from "./Bits";
import { QrCode } from "./QrCode";

/**
 * The payment-link QR modal, recreated from the merchant dashboard.
 * A real, scannable QR (generated locally, error correction H so the
 * centre mark does not break it). Sized in em.
 */
export function QrModal() {
  return (
    <div data-testid="qr-modal" className="relative w-full rounded-[1.6em] bg-ui-surface px-[1.4em] pt-[2.6em] pb-[2.6em] text-ui-ink shadow-[0_2em_5em_-1.5em_rgba(13,31,60,0.45)]">
      <span className="absolute top-[1.1em] right-[1.1em] text-ui-muted">
        <Icon name="x" className="size-[1.2em]" />
      </span>
      <div className="mx-auto w-[15.5em] rounded-[0.9em] bg-anchor p-[0.9em]">
        <div className="rounded-[0.4em] bg-ui-surface p-[0.6em]">
          <QrCode value={qr.value} />
        </div>
      </div>
      <PrimaryButton className="mt-[1.4em]">{qr.button}</PrimaryButton>
    </div>
  );
}
