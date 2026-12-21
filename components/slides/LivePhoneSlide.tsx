"use client";

import { AnimatePresence, motion } from "framer-motion";
import { livePhone as copy } from "@/content/deck";
import { methodName, payment } from "@/content/product";
import { useShow } from "@/components/show/context";
import { activeStep, demoPhone, PHONE_DIGITS } from "@/components/show/demoPhone";
import { spring } from "@/lib/motion";
import type { LocalPhase, PhoneMirror as Mirror } from "@/lib/show/types";

type StepState = "pending" | "active" | "done";
const glide = { type: "spring", stiffness: 90, damping: 20, mass: 1 } as const;

/**
 * The live demo (right before the finale).
 *
 * The iPhone itself belongs to the merchant scene behind this slide (see
 * MerchantScene): it is clicked beside the MacBook, zooms to the centre with
 * the pairing QR on its screen, and once the presenter's phone has scanned
 * it, moves to the left and mirrors that phone. Until then this slide shows
 * nothing at all; once paired, it narrates on the right, with the five steps
 * in a row underneath. Pay, processing, Payment successful and the receipt
 * all play out here (confetti on approval); Done on the phone's receipt moves
 * the show to the finale.
 *
 * Fired from the keyboard with no phone paired, a stand-in phone shows the
 * same processing → success, so the slide works without a phone.
 */
export function LivePhoneSlide() {
  const { phone: real, local } = useShow();
  const phone = demoPhone(real, local);
  const processing = local.phase === "processing" || phone?.view === "processing";
  const active = activeStep(phone, local);
  const story = narration(active, phone, local.phase);

  return (
    <div className="absolute inset-0" data-testid="live-phone" data-paired={phone ? "yes" : "no"}>
      <AnimatePresence>
        {phone && (
          <motion.div
            key="narration"
            className="absolute top-[12rem] right-[8rem] left-[53rem]"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            data-testid="live-narration"
          >
            <p className="eyebrow">{copy.eyebrow}</p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={story.title}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35 }}
              >
                <h2 className="headline mt-[1.75rem] text-[5rem] text-cloud">{story.title}</h2>
                <p className="mt-[1.5rem] max-w-[52rem] text-[1.9rem] leading-[1.45] text-cloud/75">{story.body}</p>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phone && (
          <motion.div
            key="steps"
            className="absolute top-[41rem] right-[6rem] left-[53rem]"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, delay: 0.8 }}
          >
            <Steps phone={phone} active={active} horizontal processing={processing} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function narration(active: number, phone: Mirror | null, phase: LocalPhase) {
  const n = copy.now;
  if (active <= 2) return n.method;
  if (active === 3) return n.number;
  if (phase === "processing" || phone?.view === "processing") return n.processing;
  if (phone?.view === "pin") return n.pin;
  if (active === 4) return n.pay;
  return phone?.view === "receipt" ? n.receipt : n.success;
}

function Steps({ phone, active, horizontal, processing }: { phone: Mirror | null; active: number; horizontal: boolean; processing: boolean }) {
  const s = copy.steps;
  const state = (i: number): StepState => (i < active ? "done" : i === active ? "active" : "pending");
  const methodChosen = active > 2;

  const rows: { title: string; body: React.ReactNode; key: string }[] = [
    { key: "scan", title: s.scan.title, body: phone ? s.scan.done : s.scan.waiting },
    { key: "order", title: s.order.title, body: `${payment.currency} ${payment.amountText} to ${payment.merchant}` },
    { key: "method", title: s.method.title, body: methodChosen && phone ? methodName(phone.method) : s.method.waiting },
    { key: "number", title: s.number.title, body: phone ? <NumberSlots digits={phone.digits} /> : null },
    { key: "pay", title: s.pay.title, body: processing ? s.pay.processing : active < 5 ? s.pay.waiting : s.pay.done },
  ];

  return (
    <ol className={horizontal ? "flex gap-[1.25rem]" : ""} data-testid="live-steps" data-active={active} data-layout={horizontal ? "row" : "column"}>
      {rows.map((r, i) => {
        const st = state(i);
        const last = i === rows.length - 1;
        return (
          <motion.li
            layout
            transition={glide}
            key={r.key}
            className={`relative flex ${horizontal ? `flex-col gap-[1rem] ${r.key === "number" || r.key === "pay" ? "flex-[1.25]" : "flex-1"}` : "gap-[1.5rem] pb-[1.6rem]"}`}
          >
            {!last && (
              <motion.span
                layout
                transition={glide}
                className={`absolute overflow-hidden rounded-full bg-cloud/12 ${
                  horizontal ? "top-[1.05rem] right-[-0.65rem] left-[2.85rem] h-[2px]" : "top-[2.6rem] bottom-[0.2rem] left-[1.05rem] w-[2px]"
                }`}
              >
                <motion.span
                  className={`block size-full bg-aqua/70 ${horizontal ? "origin-left" : "origin-top"}`}
                  initial={false}
                  animate={horizontal ? { scaleX: st === "done" ? 1 : 0, scaleY: 1 } : { scaleY: st === "done" ? 1 : 0, scaleX: 1 }}
                  transition={{ duration: 0.6 }}
                />
              </motion.span>
            )}
            <motion.span layout="position" transition={glide}>
              <Dot state={st} />
            </motion.span>
            <motion.div
              layout="position"
              transition={glide}
              animate={{ opacity: st === "pending" ? 0.4 : 1 }}
              className="min-w-0 pt-[0.1rem]"
            >
              <p className={`leading-tight font-semibold ${horizontal ? "text-[1.5rem]" : "text-[2rem]"} ${st === "active" ? "text-cloud" : "text-cloud/90"}`}>{r.title}</p>
              <AnimatePresence mode="wait" initial={false}>
                {r.body && (
                  <motion.div
                    key={typeof r.body === "string" ? r.body : r.key}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.3 }}
                    className={`mt-[0.4rem] leading-snug ${horizontal ? "text-[1.15rem]" : "text-[1.4rem]"} ${st === "active" ? "text-aqua" : "text-cloud/60"}`}
                  >
                    {r.body}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.li>
        );
      })}
    </ol>
  );
}

/** +251 and one slot per digit: filled as the presenter types. Never the digits themselves. */
function NumberSlots({ digits }: { digits: number }) {
  const slots = Math.max(PHONE_DIGITS, Math.min(digits, 10));
  return (
    <span className="flex flex-wrap items-center gap-x-[0.55em] gap-y-[0.3em]" data-testid="number-slots" data-digits={digits}>
      <span className="tabular font-medium">{copy.steps.number.prefix}</span>
      <span className="flex items-center gap-[0.3em]">
        {Array.from({ length: slots }, (_, i) => (
          <motion.span
            key={i}
            initial={false}
            animate={{ scale: i < digits ? 1 : 0.8 }}
            transition={spring}
            className={`inline-block size-[0.55em] rounded-full ${i < digits ? "bg-current" : "border border-current opacity-40"} ${i % 3 === 2 && i < slots - 1 ? "mr-[0.35em]" : ""}`}
          />
        ))}
      </span>
    </span>
  );
}

function Dot({ state }: { state: StepState }) {
  return (
    <span className="relative mt-[0.1rem] inline-flex size-[2.2rem] shrink-0 items-center justify-center">
      {state === "active" && <span className="pulse-ring absolute inset-0 rounded-full bg-aqua/40" />}
      <span
        className={`relative inline-flex size-[2.2rem] items-center justify-center rounded-full border-2 transition-colors duration-300 ${
          state === "done" ? "border-aqua bg-aqua text-deep" : state === "active" ? "border-aqua bg-deep" : "border-cloud/25"
        }`}
      >
        {state === "done" && (
          <svg viewBox="0 0 24 24" className="size-[1.3rem]" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4 }} />
          </svg>
        )}
      </span>
    </span>
  );
}
