"use client";

import { motion } from "framer-motion";
import { company, methodName, payment, receiptCopy } from "@/content/product";
import { Fill } from "@/components/ui/Text";
import { longDate } from "./format";

/**
 * The Digital Payment Receipt, recreated from the live product.
 * Sized in em. `animate` prints it in from the top.
 */
export function Receipt({ paidAt, method, animate = true }: { paidAt: number | null; method: string | null; animate?: boolean }) {
  const companyBlock: [string, string][] = [
    ["VAT Reg.", company.vatReg],
    ["TIN Number", company.tin],
    ["VAT Reg. Date", company.vatRegDate],
    ["P.O.Box", company.poBox],
    ["Tel", company.tel],
  ];
  const customer: [string, React.ReactNode][] = [
    ["Customer Name", <Fill key="n" value={payment.customerName} onLight />],
    ["Customer Phone", <Fill key="p" value={payment.customerPhone} onLight />],
    ["Receiver", payment.merchant],
  ];
  const summary: [string, React.ReactNode, boolean?][] = [
    ["Transaction ID", payment.transactionId],
    ["Status", receiptCopy.status],
    ["Payment Method", methodName(method)],
    ["Receipt No.", payment.receiptNo],
    ["Payment Date", longDate(paidAt)],
    [`Amount (${payment.currency})`, payment.amountText],
    ["Transaction Fee (paid by merchant)", payment.fee],
    ["VAT (15%) (paid by merchant)", payment.vat],
    [`Total Paid (${payment.currency})`, payment.amountText, true],
    ["Total Amount in Words", payment.amountWords],
    ["Payment Channel", payment.channel],
  ];

  const rows = (list: [string, React.ReactNode, boolean?][]) =>
    list.map(([k, v, strong]) => (
      <div key={k} className="flex items-center justify-between gap-[1.5em] border-t border-ui-line py-[0.5em]">
        <dt className="text-ui-muted">{k}</dt>
        <dd className={`text-right text-ui-ink ${strong ? "font-bold" : ""}`}>{v}</dd>
      </div>
    ));

  return (
    <motion.div
      data-testid="receipt-card"
      initial={animate ? { clipPath: "inset(0 0 100% 0 round 1.25em)" } : false}
      animate={{ clipPath: "inset(0 0 0% 0 round 1.25em)" }}
      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      className="w-full rounded-[1.25em] border border-ui-line bg-ui-surface px-[1.1em] pt-[1.25em] pb-[1.2em] text-ui-ink"
    >
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[1.6em] leading-[1.2] font-medium tracking-[-0.01em]">{receiptCopy.title}</h1>
          <p className="mt-[0.2em] text-[0.85em] text-ui-muted">{payment.merchant}</p>
        </div>
        <span className="inline-flex items-center gap-[0.45em] rounded-full border border-ui-line px-[0.8em] py-[0.3em] text-[0.85em]">
          <span className="size-[0.5em] rounded-full bg-ui-success" />
          {receiptCopy.status}
        </span>
      </div>

      <dl className="mt-[1em] grid grid-cols-2 gap-x-[1em] gap-y-[0.7em] rounded-[0.9em] bg-ui-canvas px-[1.1em] py-[0.9em]">
        {companyBlock.map(([k, v]) => (
          <div key={k}>
            <dt className="text-[0.75em] text-ui-muted">{k}</dt>
            <dd className="mt-[0.15em] text-[0.88em]">{v}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-[1.1em] mb-[0.4em] text-[0.78em] font-semibold text-ui-muted">{receiptCopy.customerInfo}</p>
      <dl className="text-[0.93em]">{rows(customer)}</dl>

      <p className="mt-[1em] mb-[0.4em] text-[0.78em] font-semibold text-ui-muted">{receiptCopy.summary}</p>
      <dl className="text-[0.93em]">{rows(summary)}</dl>

      <div className="mt-[0.9em] border-t border-dashed border-ui-line pt-[0.9em] text-center">
        <p className="text-[0.92em] font-medium">{receiptCopy.thanks}</p>
        <p className="mt-[0.2em] text-[0.82em] text-ui-muted">
          {receiptCopy.inquiries} {company.tel} | {company.email}
        </p>
      </div>
    </motion.div>
  );
}
