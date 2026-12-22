"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { banks, checkoutCopy, methodName, payByQr, payment, PIN_LENGTH, pinCopy, receiptCopy, wallets, type Method } from "@/content/product";
import type { PhoneTab, PhoneView } from "@/lib/show/types";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { LangPill, PrimaryButton } from "./Bits";
import { SuccessCard } from "./SuccessCard";
import { Receipt } from "./Receipt";

/**
 * Everything the customer sees on the phone: checkout → PIN → processing →
 * Payment successful → receipt. Sized in px for a ~390px-wide phone.
 * The phone drives it; the big screen renders the same component read-only
 * (`mirror`) inside a phone frame, so the two always look identical.
 */
export interface PhoneFlowProps {
  view: PhoneView;
  tab: PhoneTab;
  method: string;
  /** typed digits on the phone; the mirror receives only a count and shows dots */
  phone: string;
  /** how many PIN digits are typed: only the count, so the mirror draws the same dots */
  pin: number;
  paidAt: number | null;
  paidMethod: string | null;
  disabled?: boolean;
  mirror?: boolean;
  onTab?: (t: PhoneTab) => void;
  onMethod?: (id: string) => void;
  onPhone?: (v: string) => void;
  /** Pay on the checkout: opens the PIN screen */
  onPay?: () => void;
  /** a keypad press on the PIN screen: "0"–"9" or "del" */
  onPinKey?: (k: string) => void;
  /** Confirm on the PIN screen: the payment fires */
  onConfirm?: () => void;
  onView?: (v: PhoneView) => void;
  /** the receipt's Done button: moves the show on to the finale */
  onDone?: () => void;
}

const receiptDone = receiptCopy.done;

export function PhoneFlow(p: PhoneFlowProps) {
  const fade = p.mirror ? { duration: 0.35 } : undefined;
  return (
    <AnimatePresence mode="wait" initial={false}>
      {p.view === "checkout" && (
        <motion.div key="checkout" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade}>
          <NavBar title={checkoutCopy.title} />
          <Checkout {...p} />
        </motion.div>
      )}
      {p.view === "pin" && (
        <motion.div key="pin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade}>
          <NavBar title={pinCopy.title} onBack={() => p.onView?.("checkout")} />
          <Pin {...p} />
        </motion.div>
      )}
      {p.view === "processing" && (
        <motion.div
          key="processing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={fade}
          className="flex min-h-[520px] flex-col items-center justify-center gap-5 text-ui-muted"
          data-testid={p.mirror ? undefined : "phone-processing"}
        >
          <span className="spin inline-block size-12 rounded-full border-[3px] border-ui-line border-t-ui-button" />
          {checkoutCopy.processing}
        </motion.div>
      )}
      {p.view === "success" && (
        <motion.div key="success" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={fade} >
          <SuccessCard paidAt={p.paidAt} method={p.paidMethod} onReceipt={p.mirror ? undefined : () => p.onView?.("receipt")} />
        </motion.div>
      )}
      {p.view === "receipt" && (
        <motion.div key="receipt" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} >
          <NavBar title={receiptCopy.navTitle} onBack={() => p.onView?.("success")} />
          <Receipt paidAt={p.paidAt} method={p.paidMethod} />
          <div className="mt-6 text-[16px]">
            <PrimaryButton onClick={p.onDone} data-testid={p.mirror ? undefined : "done"} tabIndex={p.mirror ? -1 : undefined}>
              {receiptDone}
            </PrimaryButton>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ── the nav bar on top of checkout, PIN and receipt ─────────────────── */

function NavBar({ title, onBack }: { title: string; onBack?: () => void }) {
  return (
    <div className="relative mb-4 flex h-14 items-center justify-center">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back"
        data-testid="nav-back"
        className="absolute left-0 flex size-12 items-center justify-center rounded-full border border-ui-line bg-ui-surface text-ui-ink shadow-[0_2px_8px_-2px_rgba(13,31,60,0.16)] active:bg-ui-line/60"
      >
        <Icon name="chevronLeft" className="size-7" />
      </button>
      <h1 className="text-[17px] font-semibold">{title}</h1>
    </div>
  );
}

/* ── PIN confirmation, after Pay ─────────────────────────────────────── */

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];

function Pin({ pin, paidMethod, method, onPinKey, onConfirm, disabled, mirror }: PhoneFlowProps) {
  const full = pin >= PIN_LENGTH;
  return (
    <div className="rounded-[20px] border border-ui-line bg-ui-surface px-5 pt-7 pb-7 shadow-[0_8px_24px_-12px_rgba(13,31,60,0.18)]" data-testid={mirror ? undefined : "pin-screen"}>
      <div className="text-center">
        <p className="text-[13px] text-ui-muted">
          {pinCopy.payingTo} {payment.merchant}
        </p>
        <p className="mt-2 flex items-baseline justify-center gap-1.5">
          <span className="text-[14px] text-ui-muted">{payment.currency}</span>
          <span className="tabular text-[34px] leading-tight font-semibold tracking-[-0.02em]">{payment.amountText}</span>
        </p>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-ui-canvas px-3 py-1.5 text-[13px]">
          <Icon name="lock" className="size-3.5 text-ui-success" /> {methodName(paidMethod ?? method)}
        </p>
      </div>

      <h2 className="mt-9 text-center text-[17px] font-medium">{pinCopy.prompt}</h2>
      <p className="mt-1.5 text-center text-[13px] text-ui-muted">{pinCopy.hint}</p>
      <div className="mt-6 flex justify-center gap-3" data-testid={mirror ? undefined : "pin-dots"} data-count={pin}>
        {Array.from({ length: PIN_LENGTH }, (_, i) => (
          <span
            key={i}
            className={`flex size-12 items-center justify-center rounded-xl border ${i === pin ? "border-ui-button ring-2 ring-ui-button/20" : "border-ui-line"} bg-ui-canvas`}
          >
            {i < pin && <span className="size-3 rounded-full bg-ui-ink" />}
          </span>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-3 gap-3">
        {KEYS.map((k, i) =>
          k === "" ? (
            <span key={i} />
          ) : (
            <button
              key={i}
              type="button"
              onClick={() => onPinKey?.(k)}
              aria-label={k === "del" ? "Delete" : k}
              tabIndex={mirror ? -1 : undefined}
              className="flex h-15 items-center justify-center rounded-xl bg-ui-canvas text-[22px] font-medium active:bg-ui-line"
            >
              {k === "del" ? <span className="text-[20px] text-ui-muted">⌫</span> : k}
            </button>
          ),
        )}
      </div>

      <div className="mt-8 text-[17px]">
        <PrimaryButton onClick={onConfirm} disabled={!full || disabled} data-testid={mirror ? undefined : "confirm-pin"} tabIndex={mirror ? -1 : undefined}>
          {pinCopy.confirm}
        </PrimaryButton>
      </div>
    </div>
  );
}

/* ── checkout, recreated from the live payment page ─────────────────── */

function Checkout({ method, onMethod, onPay, disabled, tab, onTab, phone, onPhone, mirror }: PhoneFlowProps) {
  const setTab = (t: PhoneTab) => onTab?.(t);
  const pick = (id: string) => onMethod?.(id);
  const [query, setQuery] = useState("");
  const shownBanks = useMemo(
    () => banks.filter((b) => b.label.toLowerCase().includes(query.trim().toLowerCase())),
    [query],
  );

  return (
    <div className="rounded-[20px] border border-ui-line bg-ui-surface px-5 pt-6 pb-6 shadow-[0_8px_24px_-12px_rgba(13,31,60,0.18)]">
      <div className="flex items-center justify-between">
        <Logo variant="horizontal" tone="dark" className="text-[26px]" />
        <span className="text-[13px]">
          <LangPill />
        </span>
      </div>

      <section className="mt-6 rounded-2xl border border-ui-line px-4 py-4">
        <p className="text-[12px] tracking-[0.18em] text-ui-muted">{checkoutCopy.orderSummary}</p>
        <dl className="mt-4 space-y-3 border-b border-ui-line pb-4 text-[14px]">
          <div className="flex justify-between gap-4">
            <dt className="text-ui-muted">{checkoutCopy.merchant}</dt>
            <dd className="font-medium">{payment.merchant}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ui-muted">{checkoutCopy.description}</dt>
            <dd className="text-right">{payment.description}</dd>
          </div>
        </dl>
        <div className="mt-4 flex items-center justify-between">
          <span className="font-semibold">{checkoutCopy.amount}</span>
          <span className="flex min-w-[150px] items-center justify-between gap-3 rounded-xl border border-ui-line bg-ui-canvas px-3.5 py-2.5">
            <span className="text-[13px] text-ui-muted">{payment.currency}</span>
            <span className="tabular text-[20px] font-semibold">{payment.amountText}</span>
          </span>
        </div>
      </section>

      <h2 className="mt-9 text-[17px] font-medium">{checkoutCopy.selectMethod}</h2>
      <p className="mt-1 text-[13px] text-ui-muted">{checkoutCopy.selectHint}</p>

      <div className="mt-5 grid grid-cols-2 rounded-full bg-ui-canvas p-1 text-[14px]">
        {(["wallets", "banks"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-full py-2.5 ${tab === t ? "bg-ui-surface font-medium shadow-[0_1px_4px_rgba(13,31,60,0.12)]" : "text-ui-muted"}`}
          >
            {t === "wallets" ? checkoutCopy.wallets : checkoutCopy.banks}
          </button>
        ))}
      </div>

      {tab === "wallets" ? (
        <div className={`mt-5 grid gap-3 ${wallets.length > 1 ? "grid-cols-2" : "grid-cols-1"}`} data-testid={mirror ? undefined : "wallets"}>
          {wallets.map((m) => (
            <MethodTile key={m.id} m={m} selected={method === m.id} onSelect={pick} big />
          ))}
        </div>
      ) : (
        <>
          <label className="mt-4 flex items-center gap-2 rounded-xl bg-ui-canvas px-3 py-3 text-[14px] text-ui-muted">
            <Icon name="search" className="size-4" />
            <input
              readOnly={mirror}
              tabIndex={mirror ? -1 : undefined}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={checkoutCopy.searchBank}
              className="w-full bg-transparent text-ui-ink outline-none placeholder:text-ui-muted"
            />
          </label>
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {shownBanks.map((m) => (
              <MethodTile key={m.id} m={m} selected={method === m.id} onSelect={pick} />
            ))}
            {!query && (
              <button
                type="button"
                onClick={() => pick(payByQr.id)}
                className={`flex flex-col items-center justify-center rounded-xl border px-1.5 py-2.5 text-center ${
                  method === payByQr.id ? "border-ui-button ring-2 ring-ui-button/20" : "border-ui-line"
                }`}
              >
                <span className="text-[9px] tracking-[0.12em] text-ui-muted uppercase">{payByQr.via}</span>
                <span className="mt-1 text-[13px] font-medium">{payByQr.label}</span>
                <span className="mt-0.5 text-[10px] leading-tight text-ui-muted">{payByQr.body}</span>
              </button>
            )}
          </div>
        </>
      )}

      <label className="mt-9 block text-[14px] font-medium">{checkoutCopy.phone}</label>
      <div className="mt-2.5 flex overflow-hidden rounded-xl border border-ui-line bg-ui-canvas">
        <span className="flex items-center gap-1 border-r border-ui-line px-3 text-[14px]">
          +251 <Icon name="chevronDown" className="size-3.5 text-ui-muted" />
        </span>
        <input
          type="tel"
          inputMode="tel"
          autoComplete="off"
          placeholder="Phone number"
          readOnly={mirror}
          tabIndex={mirror ? -1 : undefined}
          value={phone}
          onChange={(e) => onPhone?.(e.target.value.replace(/[^\d ]/g, "").slice(0, 14))}
          className={`w-full bg-transparent px-3 py-3.5 text-[15px] outline-none placeholder:text-ui-muted ${mirror ? "tracking-[0.2em]" : ""}`}
          data-testid={mirror ? undefined : "phone-number"}
        />
      </div>
      <p className="mt-2 text-[12px] text-ui-muted">{checkoutCopy.phoneHint}</p>

      <p className="mt-10 flex items-center justify-center gap-1.5 text-[12px] text-ui-muted">
        <Icon name="lock" className="size-3.5 text-ui-success" /> {checkoutCopy.secure}
      </p>
      <div className="mt-5 text-[17px]">
        <PrimaryButton onClick={onPay} disabled={disabled} data-testid={mirror ? "mirror-pay" : "pay"} aria-label="Pay" tabIndex={mirror ? -1 : undefined}>
          {checkoutCopy.pay}
        </PrimaryButton>
      </div>
    </div>
  );
}

function MethodTile({ m, selected, onSelect, big = false }: { m: Method; selected: boolean; onSelect: (id: string) => void; big?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(m.id)}
      aria-pressed={selected}
      className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-1.5 text-center ${big ? "py-4" : "py-3"} ${
        selected ? "border-ui-button ring-2 ring-ui-button/20" : "border-ui-line"
      }`}
    >
      <span
        className={`inline-flex items-center justify-center rounded-full bg-ui-canvas font-semibold text-ui-button ${
          big ? "size-11 text-[14px]" : "size-8 text-[11px]"
        }`}
      >
        {m.mono}
      </span>
      <span className={big ? "text-[14px] font-medium" : "text-[12px] leading-tight"}>{m.label}</span>
    </button>
  );
}
