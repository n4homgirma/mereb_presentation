import type { Transition, Variants } from "framer-motion";
import { motionTokens } from "./brand";

export const spring = motionTokens.spring as Transition;
export const softSpring = motionTokens.softSpring as Transition;
export const ease = motionTokens.ease as unknown as [number, number, number, number];

/** The slide container: orchestrates its children. */
export const slideVariants: Variants = {
  initial: { opacity: 0 },
  enter: {
    opacity: 1,
    transition: { duration: 0.5, ease, staggerChildren: motionTokens.stagger, delayChildren: 0.18 },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.42, ease, staggerChildren: 0.03, staggerDirection: -1 },
  },
};

/** A child that rises into place. */
export const rise: Variants = {
  initial: { opacity: 0, y: 28 },
  enter: { opacity: 1, y: 0, transition: spring },
  exit: { opacity: 0, y: -14, transition: { duration: 0.28, ease } },
};

/** Container that only staggers (no fade of its own). */
export const stagger = (gap: number = motionTokens.stagger, delay = 0): Variants => ({
  initial: {},
  enter: { transition: { staggerChildren: gap, delayChildren: delay } },
  exit: { transition: { staggerChildren: 0.02, staggerDirection: -1 } },
});

/** Hairlines that draw from the left. */
export const drawX: Variants = {
  initial: { scaleX: 0, opacity: 0 },
  enter: { scaleX: 1, opacity: 1, transition: { duration: 0.9, ease } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};
