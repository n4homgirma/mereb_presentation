"use client";

import { AnimatePresence, LayoutGroup, motion, type Variants } from "framer-motion";
import { SLIDES } from "@/components/slides";
import { Logo } from "@/components/ui/Logo";
import { MerchantScene } from "@/components/merchant/MerchantScene";
import { ease, slideVariants } from "@/lib/motion";
import { useShow } from "./context";
import { demoPhone } from "./demoPhone";

// Slides drift a little in the direction of travel.
const sectionVariants: Variants = {
  initial: (dir: number) => ({ ...(slideVariants.initial as object), x: dir * 40 }),
  enter: { ...(slideVariants.enter as object), x: 0 },
  exit: (dir: number) => ({ ...(slideVariants.exit as object), x: dir * -40 }),
};

export function Deck() {
  const { local, phone } = useShow();
  const def = SLIDES[local.slide] ?? SLIDES[0];
  const { Component } = def;
  // The live demo waiting for its phone: just the phone and its QR, nothing else.
  // The PIN moment on the live demo: the phone is zoomed in to the top edge, so the corner logo and progress step aside.
  const live = def.id === "live-phone" ? demoPhone(phone, local) : null;
  const pinMoment = live?.view === "pin" && local.phase !== "processing" && local.phase !== "approved";
  const chrome = (def.id === "live-phone" && !live) || pinMoment ? false : def.chrome;

  return (
    <LayoutGroup>
      <main className="stage" data-testid="stage" data-slide={local.slide} data-slide-id={def.id} data-phase={local.phase}>
        {/* scenes that persist across a run of slides (the camera keeps moving) */}
        <AnimatePresence>
          {def.scene === "merchant" && (
            <motion.div key="scene-merchant" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.5 } }}>
              <MerchantScene />
            </motion.div>
          )}
        </AnimatePresence>

        {/* no drift on a scene: its slides line up with the scene behind them */}
        <AnimatePresence custom={def.scene ? 0 : local.dir} initial>
          <motion.section
            key={def.id}
            custom={def.scene ? 0 : local.dir}
            variants={sectionVariants}
            initial="initial"
            animate="enter"
            exit="exit"
            className="absolute inset-0"
            aria-label={def.label}
          >
            <Component />
          </motion.section>
        </AnimatePresence>

        {/* Persistent chrome. Vertical lockup (title) → horizontal (here) → mark (ceremony). */}
        <AnimatePresence>
          {chrome === true && (
            // The shared mark and wordmark morph in from the title's vertical
            // lockup; on the way to the ceremony the mark flies on, the wordmark fades.
            <motion.div key="chrome-logo" className="absolute top-[3.5rem] left-[10rem]" exit={{ opacity: 0, transition: { duration: 0.25 } }}>
              <Logo variant="horizontal" shared className="text-[3rem]" />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {chrome && (
            <motion.div
              key="progress"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease }}
              className="absolute top-[4.85rem] right-[10rem] flex w-[42rem] gap-[0.35rem]"
              aria-hidden
            >
              {SLIDES.map((s, i) => (
                <span key={s.id} className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-cloud/15">
                  {i <= local.slide && (
                    <motion.span
                      layoutId={i === local.slide ? "progress-head" : undefined}
                      className={`absolute inset-0 rounded-full ${i === local.slide ? "bg-aqua" : "bg-cloud/45"}`}
                    />
                  )}
                </span>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </LayoutGroup>
  );
}
