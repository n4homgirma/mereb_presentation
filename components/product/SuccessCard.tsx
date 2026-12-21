"use client";

import { motion } from "framer-motion";
import { methodName, payment, successCopy } from "@/content/product";
import { Logo } from "@/components/ui/Logo";
import { Icon } from "@/components/ui/Icon";
import { Fill } from "@/components/ui/Text";
import { LangPill, PrimaryButton, SuccessCheck } from "./Bits";
import { shortDate } from "./format";

/**
 * The customer's "Payment successful" screen, recreated from the live product.
 * Sized in em: set font-size on a parent to scale it (projector or phone).
 */
export function SuccessCard({
  paidAt,
  method,
  animate = true,
  onReceipt,
}: {
  paidAt: number | null;
  method: string | null;
  animate?: boolean;
  onReceipt?: () => void;
}) {
  const rows: [string, React.ReactNode][] = [
    [successCopy.date, shortDate(paidAt)],
    [successCopy.method, methodName(method)],
    [successCopy.paidBy, <Fill key="n" value={payment.customerName} onLight />],
    [
      successCopy.reference,
      <span key="r" className="inline-flex items-center gap-[0.5em] font-mono">
        {payment.transactionId}
        <Icon name="copy" className="size-[1em] text-ui-muted" />
      </span>,
    ],
    [successCopy.fee, payment.feeNote],
  ];

  return (
    <div
      data-testid="success-card"
      className="w-full rounded-[1.5em] border border-ui-line bg-ui-surface px-[1.1em] pt-[1.25em] pb-[1.4em] text-ui-ink shadow-[0_2em_4em_-2em_rgba(0,28,60,0.45)]"
    >
      <div className="flex items-center justify-between">
        <Logo variant="horizontal" tone="dark" className="text-[1.9em]" />
        <LangPill />
      </div>

      <div className="mt-[1.6em] flex justify-center">
        <SuccessCheck animate={animate} />
      </div>
      <h1 className="mt-[0.9em] text-center text-[1.75em] font-medium tracking-[-0.01em]">{successCopy.title}</h1>
      <p className="mt-[0.2em] flex items-baseline justify-center gap-[0.35em]">
        <span className="text-[1.05em] text-ui-muted">{payment.currency}</span>
        <span className="tabular text-[2.9em] leading-[1.15] font-semibold tracking-[-0.02em]">{payment.amountText}</span>
      </p>
      <p className="text-center text-[1.05em] text-ui-muted">
        {successCopy.paidTo} {payment.merchant}
      </p>

      <motion.dl
        initial={animate ? { opacity: 0, y: 12 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: animate ? 0.35 : 0, duration: 0.4 }}
        className="mt-[1.6em] rounded-[1em] border border-ui-line bg-ui-canvas px-[1.25em] py-[0.9em]"
      >
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-[1.5em] border-t border-ui-line py-[0.85em] first:border-t-0">
            <dt className="text-ui-muted">{k}</dt>
            <dd className="text-right">{v}</dd>
          </div>
        ))}
      </motion.dl>

      <PrimaryButton icon="receipt" className="mt-[1.6em]" onClick={onReceipt} data-testid="view-receipt">
        {successCopy.receiptButton}
      </PrimaryButton>
      <p className="mt-[1.1em] text-center text-[0.95em] text-ui-muted">
        {successCopy.help} <span className="font-medium text-ui-button">{successCopy.contact}</span>
      </p>
    </div>
  );
}
