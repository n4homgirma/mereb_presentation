import { payment, PIN_LENGTH } from "@/content/product";
import type { PhoneMirror } from "@/lib/show/types";
import type { Local } from "./context";

/** on the way into the payment slide, how long the cursor takes to tap Open checkout before the phone moves */
export const OPEN_CHECKOUT_MS = 1500;

export const PHONE_DIGITS = 9; // an Ethiopian mobile number after +251
/** the number typed on the phone */
const SAMPLE_NUMBER = "911 234 567";

/** The payment slide's screens, in order: each → shows the next one. */
export const STEP = { checkout: 0, chosen: 1, number: 2, pay: 3, pin: 4, paid: 5 } as const;

/** How much gets typed on a screen: the number, then the PIN. */
export const typedTarget = (step: number) => (step === STEP.number ? PHONE_DIGITS : step === STEP.pin ? PIN_LENGTH : 0);

/** The sample number up to its nth digit, spaces kept. */
function firstDigits(n: number) {
  let out = "";
  for (const c of SAMPLE_NUMBER) {
    if (c !== " " && n-- <= 0) break;
    out += c;
  }
  return out.trimEnd();
}

/** What the iPhone on the payment slide shows. */
export function demoPhone({ step, typed, phase, method }: Local): PhoneMirror {
  const paid = phase === "processing" || phase === "approved";
  const digits = paid || step > STEP.number ? PHONE_DIGITS : step === STEP.number ? typed : 0;
  const picked = paid || step >= STEP.chosen;
  return {
    view: phase === "processing" ? "processing" : paid ? "success" : step === STEP.pin ? "pin" : "checkout",
    tab: "wallets",
    method: picked ? (method ?? payment.defaultMethod) : "",
    picked,
    digits,
    number: firstDigits(digits),
    pin: !paid && step === STEP.pin ? typed : 0,
    // telebirr sits halfway down the checkout
    scroll: !paid && step === STEP.chosen ? 0.6 : 0,
  };
}

/** The row of steps: 2 method · 3 number · 4 pay (and PIN, processing) · 5 done */
export function activeStep(local: Local) {
  if (local.phase === "approved") return 5;
  if (local.phase === "processing" || local.step >= STEP.pay) return 4;
  return local.step === STEP.number ? 3 : 2;
}
