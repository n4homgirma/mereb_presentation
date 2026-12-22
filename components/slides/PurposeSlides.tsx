"use client";

import { motion, type Variants } from "framer-motion";
import { purpose, strategyFooter, weAreMereb } from "@/content/strategy";
import { ease, rise, stagger } from "@/lib/motion";
import { Head, ReportSlide, card, strongCard } from "./ReportSlides";

/* ── vision, mission and values (one slide) ──────────────────────────── */

export function PurposeSlide() {
  return (
    <ReportSlide footer={strategyFooter}>
      <Head eyebrow={purpose.eyebrow} headline={purpose.headline} />
      <div className="mt-[3rem] grid grid-cols-[42rem_1fr] gap-[4.5rem]">
        <div className="flex flex-col gap-[2rem]">
          <motion.section variants={rise} className={`${strongCard} px-[3rem] py-[2.75rem]`}>
            <p className="eyebrow">{purpose.vision.label}</p>
            <p className="headline mt-[1.25rem] text-[3.25rem] leading-[1.12] text-cloud">{purpose.vision.body}</p>
          </motion.section>
          <motion.section variants={rise} className={`${card} px-[3rem] py-[2.5rem]`}>
            <p className="eyebrow">{purpose.mission.label}</p>
            <p className="mt-[1.25rem] text-[2rem] leading-[1.4] font-medium text-cloud/90">{purpose.mission.body}</p>
          </motion.section>
        </div>
        <div>
          <motion.h3 variants={rise} className="text-[2rem] font-bold tracking-headline text-cloud">
            {purpose.valuesTitle}
          </motion.h3>
          <motion.ol variants={stagger(0.08, 0.2)} className="mt-[1.5rem] flex flex-col gap-[1.25rem]">
            {purpose.values.map((v) => (
              <motion.li key={v.title} variants={rise} className="flex items-center gap-[1.75rem]">
                {/* the value's initial: the five spell MEREB (revealed on the next slide) */}
                <span className="inline-flex size-[4.5rem] shrink-0 items-center justify-center rounded-[1rem] border border-aqua/40 bg-anchor text-[2.5rem] font-extrabold text-aqua">
                  {v.letter}
                </span>
                <div>
                  <h4 className="text-[2rem] leading-[1.2] font-bold tracking-headline text-cloud">{v.title}</h4>
                  <p className="mt-[0.25rem] text-[1.5rem] leading-[1.4] text-cloud/75">{v.body}</p>
                </div>
              </motion.li>
            ))}
          </motion.ol>
        </div>
      </div>
    </ReportSlide>
  );
}

/* ── "We are MEREB": the showstopper ─────────────────────────────────── */

/*
 * Timed to the network's wavefront, which ShowProvider sweeps left → right
 * across the screen as this slide opens: each giant letter ignites as the
 * wave passes it. Then a thread links the letters, each node unfolds its
 * value, and a light sweeps across the word.
 */
const LETTER_AT = (i: number) => 0.5 + i * 0.28; // s: the wave reaching each column
const WORD_AT = (i: number) => 2.05 + i * 0.17;
const SHINE_AT = 3.1;

const letterV: Variants = {
  initial: { opacity: 0, y: "5rem", scale: 0.62, filter: "blur(26px)" },
  enter: (i: number) => ({
    opacity: 1,
    y: "0rem",
    scale: 1,
    filter: "blur(0px)",
    transition: { delay: LETTER_AT(i), type: "spring", stiffness: 120, damping: 13, filter: { delay: LETTER_AT(i), duration: 0.6 } },
  }),
  exit: { opacity: 0, y: "-2rem", transition: { duration: 0.3, ease } },
};

const shineV: Variants = {
  initial: { backgroundPosition: "160% 0%" },
  enter: (i: number) => ({ backgroundPosition: "-60% 0%", transition: { delay: SHINE_AT + i * 0.09, duration: 1.1, ease } }),
  exit: { opacity: 0 },
};

const nodeV: Variants = {
  initial: { scale: 0, opacity: 0 },
  enter: (i: number) => ({ scale: 1, opacity: 1, transition: { delay: LETTER_AT(i) + 0.25, type: "spring", stiffness: 260, damping: 15 } }),
  exit: { opacity: 0 },
};

const ringV: Variants = {
  initial: { scale: 1, opacity: 0 },
  enter: (i: number) => ({ scale: [1, 3.2], opacity: [0.7, 0], transition: { delay: WORD_AT(i) - 0.1, duration: 1.1, ease: "easeOut" } }),
  exit: { opacity: 0 },
};

const wordV: Variants = {
  initial: { opacity: 0, y: "1.5rem" },
  enter: (i: number) => ({ opacity: 1, y: "0rem", transition: { delay: WORD_AT(i), type: "spring", stiffness: 140, damping: 18 } }),
  exit: { opacity: 0, transition: { duration: 0.25 } },
};

const fadeAt = (delay: number, duration = 0.8): Variants => ({
  initial: { opacity: 0 },
  enter: { opacity: 1, transition: { delay, duration, ease } },
  exit: { opacity: 0, transition: { duration: 0.25 } },
});

const threadV: Variants = {
  initial: { scaleX: 0 },
  enter: { scaleX: 1, transition: { delay: LETTER_AT(0) + 0.15, duration: LETTER_AT(4) - LETTER_AT(0) + 0.35, ease: "easeInOut" } },
  exit: { opacity: 0 },
};

const LETTER_GRADIENT = "bg-[linear-gradient(180deg,var(--mp-cloud)_35%,var(--mp-aqua)_115%)]";
const SHINE_GRADIENT =
  "bg-[linear-gradient(105deg,transparent_42%,rgba(255,255,255,0.95)_50%,transparent_58%)] bg-[length:260%_100%]";

export function MerebSlide() {
  const letters = weAreMereb.word.split("");
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center" aria-label={weAreMereb.sentence}>
      <span className="sr-only">{weAreMereb.sentence}</span>

      {/* a soft aqua bloom behind the word once it has formed */}
      <motion.div
        variants={fadeAt(1.6, 1.4)}
        className="pointer-events-none absolute top-1/2 left-1/2 h-[34rem] w-[110rem] -translate-x-1/2 -translate-y-[62%] rounded-full bg-[radial-gradient(closest-side,rgba(60,219,192,0.16),transparent)]"
      />

      <motion.p variants={fadeAt(0.15, 0.7)} className="text-[2rem] font-semibold tracking-[0.5em] text-cloud/75 uppercase" aria-hidden>
        {weAreMereb.lead}
      </motion.p>

      <div className="relative mt-[2rem] grid w-[110rem] grid-cols-5" aria-hidden data-testid="mereb">
        {letters.map((l, i) => (
          <motion.span
            key={i}
            custom={i}
            variants={letterV}
            className="relative flex justify-center text-[17rem] leading-[0.95] font-extrabold tracking-[-0.02em] drop-shadow-[0_0_2.5rem_rgba(60,219,192,0.25)]"
          >
            <span className={`${LETTER_GRADIENT} bg-clip-text text-transparent`}>{l}</span>
            {/* the light that sweeps across the finished word */}
            <motion.span custom={i} variants={shineV} className={`absolute inset-0 flex justify-center ${SHINE_GRADIENT} bg-clip-text text-transparent`}>
              {l}
            </motion.span>
          </motion.span>
        ))}
      </div>

      {/* the thread that connects them, a node under each letter */}
      <div className="relative mt-[2.5rem] h-[2rem] w-[110rem]" aria-hidden>
        <motion.div variants={threadV} className="absolute top-1/2 right-[11rem] left-[11rem] h-[2px] origin-left bg-aqua/55" />
        <div className="absolute inset-0 grid grid-cols-5">
          {letters.map((_, i) => (
            <span key={i} className="relative flex items-center justify-center">
              <motion.span custom={i} variants={ringV} className="absolute size-[1.5rem] rounded-full border-2 border-aqua" />
              <motion.span custom={i} variants={nodeV} className="size-[1.5rem] rounded-full bg-aqua shadow-[0_0_1.25rem_rgba(60,219,192,0.8)]" />
            </span>
          ))}
        </div>
      </div>

      {/* each letter unfolds into its value */}
      <ol className="mt-[2.5rem] grid w-[110rem] grid-cols-5" aria-hidden>
        {weAreMereb.values.map((v, i) => (
          <motion.li key={v} custom={i} variants={wordV} className="text-center text-[2.75rem] leading-[1.15] font-bold tracking-headline text-cloud">
            <span className="text-aqua">{v.charAt(0)}</span>
            {v.slice(1)}
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
