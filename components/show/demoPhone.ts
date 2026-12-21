import { payment } from "@/content/product";
import type { LocalPhase, PhoneMirror } from "@/lib/show/types";
import type { Local } from "./context";

export const PHONE_DIGITS = 9; // an Ethiopian mobile number after +251

const isPaid = (p: LocalPhase) => p === "processing" || p === "approved";

/**
 * The phone the live demo shows: the paired phone, or (paid from the
 * keyboard with nothing paired) a stand-in that just paid. Null = nothing
 * paired yet, so the demo shows the pairing QR.
 */
export function demoPhone(real: PhoneMirror | null, local: Local): PhoneMirror | null {
  if (real) return real;
  if (!isPaid(local.phase)) {
    if (!local.scanned) return null;
    // "next" skipped the QR: a stand-in phone on a fresh checkout
    return {
      id: "stand-in",
      pairedAt: 0,
      bootId: "",
      view: "checkout",
      tab: "wallets",
      method: payment.defaultMethod,
      picked: false,
      digits: 0,
      pin: 0,
      scroll: 0,
    };
  }
  return {
    id: "stand-in",
    pairedAt: 0,
    bootId: "",
    view: local.phase === "processing" ? "processing" : "success",
    tab: "wallets",
    method: local.method ?? payment.defaultMethod,
    picked: true,
    digits: PHONE_DIGITS,
    pin: 0,
    scroll: 0,
  };
}

/** 0 scan · 1 order · 2 method · 3 number · 4 pay · 5 sent */
export function activeStep(phone: PhoneMirror | null, local: Local) {
  if (!phone) return 0;
  const processing = local.phase === "processing" || phone.view === "processing";
  // while processing, "Tap Pay" stays live (spinning); approved ticks it off
  // the PIN screen is still "Tap Pay": the payment fires on Confirm
  if (!isPaid(local.phase) && phone.view === "pin") return 4;
  if (isPaid(local.phase) || phone.view !== "checkout") return processing ? 4 : 5;
  if (!(phone.picked || phone.digits > 0)) return 2;
  if (phone.digits < PHONE_DIGITS) return 3;
  return 4;
}
