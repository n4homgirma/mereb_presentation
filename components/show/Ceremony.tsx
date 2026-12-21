"use client";

import { AnimatePresence, motion, type Variants } from "framer-motion";
import { ceremony, receipt } from "@/content/ceremony";
import { ease, rise, spring } from "@/lib/motion";
import { Logo } from "@/components/ui/Logo";
import { useShow } from "./context";

/**
 * standby → approved ("Mereb Pay is now live"). The payment itself plays
 * out on the live demo slide; while it processes, the finale stays on standby.
 * A ceremonial simulation: nothing here touches a payment system.
 */
export function Ceremony() {
  const { local } = useShow();
  return (
    <div className="absolute inset-0" data-testid="ceremony" data-phase={local.phase}>
      <AnimatePresence mode="wait">
        {local.phase === "approved" ? (
          <Approved key={`approved-${local.paidAt}`} quiet={local.quiet} paidAt={local.paidAt} />
        ) : (
          <Standby key="standby" />
        )}
      </AnimatePresence>
    </div>
  );
}

const phase: Variants = {
  initial: { opacity: 0 },
  enter: { opacity: 1, transition: { duration: 0.4, ease, staggerChildren: 0.12, delayChildren: 0.05 } },
  exit: { opacity: 0, transition: { duration: 0.3, ease } },
};

function Phase({ children, className = "", initial = "initial" }: { children: React.ReactNode; className?: string; initial?: "initial" | false }) {
  return (
    <motion.div
      variants={phase}
      initial={initial}
      animate="enter"
      exit="exit"
      className={`absolute inset-0 flex flex-col items-center justify-center text-center ${className}`}
    >
      {children}
    </motion.div>
  );
}

/* ── standby ──────────────────────────────────────────────────────────── */

function Standby() {
  return (
    <Phase>
      <div className="scrim flex flex-col items-center">
        <motion.div variants={rise}>
          <Logo variant="icon" shared className="text-[11rem]" />
        </motion.div>
        <motion.div variants={rise} className="mt-[4.5rem] flex items-center gap-[1.25rem]">
          <span className="relative inline-flex size-[0.875rem]">
            <span className="pulse pulse-ring absolute inset-0 rounded-full bg-aqua" />
            <span className="pulse pulse-dot relative inline-block size-full rounded-full bg-aqua" />
          </span>
          <span className="eyebrow">{ceremony.standby.status}</span>
        </motion.div>
      </div>

    </Phase>
  );
}

/* ── approved ─────────────────────────────────────────────────────────── */

function formatCompleted(ts: number | null) {
  if (!ts) return "—";
  const d = new Date(ts);
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const date = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return `${time} · ${date}`;
}

function Approved({ quiet, paidAt }: { quiet: boolean; paidAt: number | null }) {
  // quiet = restored after a reload: show the end state without replaying it
  const d = (s: number) => (quiet ? 0 : s);
  const fields: [string, string][] = [
    [receipt.labels.transaction, receipt.transaction],
    [receipt.labels.amount, receipt.amount],
    [receipt.labels.merchant, receipt.merchant],
    [receipt.labels.completed, formatCompleted(paidAt)],
  ];

  return (
    <Phase initial={quiet ? false : "initial"}>
      <div className="scrim flex flex-col items-center" data-testid="approved">
        {/* the mark, now live: colours drift through it and it breathes, with rings pulsing out */}
        <motion.div
          className="relative"
          initial={quiet ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ ...spring, delay: d(0.1) }}
        >
          <span aria-hidden className="pulse live-ring absolute inset-[-6%] rounded-full border-[0.2rem] border-aqua/60" />
          <span aria-hidden className="pulse live-ring live-ring-2 absolute inset-[-6%] rounded-full border-[0.2rem] border-aqua/60" />
          <div className="pulse live-breathe">
            <Logo variant="icon" live className="text-[10rem]" />
          </div>
        </motion.div>

        {/* "Mereb Pay is now live" rises in from behind a mask (padding keeps descenders safe) */}
        <div className="mt-[1.5rem] overflow-hidden px-[1rem] py-[0.75rem]">
          <motion.h2
            initial={quiet ? false : { y: "110%" }}
            animate={{ y: 0 }}
            transition={{ ...spring, delay: d(0.75) }}
            className="headline text-[8rem] leading-[1.2] whitespace-nowrap text-cloud"
            data-testid="now-live"
          >
            {ceremony.approved.title} <span className="text-aqua">{ceremony.approved.live}</span>
          </motion.h2>
        </div>
      </div>

      {/* the first transaction card rises from the bottom of the screen */}
      <motion.div
        initial={quiet ? false : { y: "40rem", opacity: 1 }}
        animate={{ y: "0rem", opacity: 1 }}
        transition={{ type: "spring", stiffness: 60, damping: 14, mass: 1.1, delay: d(1.5) }}
        className="relative mt-[4.5rem] rounded-[1.5rem] border border-white bg-white text-left text-ui-ink shadow-[0_2.5rem_5rem_-2rem_rgba(0,0,0,0.6)]"
        data-testid="receipt"
      >
        <p className="border-b border-ui-line px-[2.5rem] py-[1.1rem] text-[0.9375rem] font-semibold tracking-[0.28em] text-ui-button">
          {ceremony.approved.card}
        </p>
        <dl className="grid grid-cols-4 divide-x divide-ui-line">
          {fields.map(([k, v]) => (
            <div key={k} className="px-[2.5rem] py-[1.75rem]">
              <dt className="text-[0.9375rem] font-semibold tracking-[0.24em] text-ui-muted">{k}</dt>
              <dd className="tabular mt-[0.625rem] text-[1.75rem] font-bold whitespace-nowrap text-ui-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </motion.div>
    </Phase>
  );
}
