"use client";

import { motion, type Transition } from "framer-motion";
import { MarkArt, WordArt, WORD_ASPECT, type LogoTone } from "./LogoArt";

/**
 * The Mereb Pay logo in its three official lockups:
 *   vertical   — mark above wordmark (title)
 *   horizontal — mark beside wordmark (corner of content slides, phone)
 *   icon       — the woven-net mark alone (ceremony)
 *
 * Size it with font-size: the mark is always 1em tall; proportions follow the
 * official files. Pass `shared` and the mark and wordmark carry layoutIds, so
 * moving between slides morphs one lockup into the next.
 */
export type LockupVariant = "vertical" | "horizontal" | "icon";

// Proportions measured from verticalwhite.svg / horizontalwhite.svg, in mark heights.
const SPEC = {
  vertical: { gap: 0.14, word: 0.42 },
  horizontal: { gap: 0.23, word: 0.57 },
  icon: { gap: 0, word: 0 },
} as const;

const morph: Transition = { type: "spring", stiffness: 110, damping: 22, mass: 1 };

export function Logo({
  variant = "horizontal",
  className = "",
  shared = false,
  tone = "light",
  live = false,
}: {
  variant?: LockupVariant;
  className?: string;
  shared?: boolean;
  tone?: LogoTone;
  /** animated colours on the mark (finale) */
  live?: boolean;
}) {
  const s = SPEC[variant];
  return (
    <div
      role="img"
      aria-label="Mereb Pay"
      className={`inline-flex items-center leading-none ${variant === "vertical" ? "flex-col" : "flex-row"} ${className}`}
    >
      <motion.div layoutId={shared ? "mp-mark" : undefined} transition={morph} className="size-[1em] shrink-0">
        <MarkArt tone={tone} live={live} className="block size-full" />
      </motion.div>
      {variant !== "icon" && (
        <motion.div
          layoutId={shared ? "mp-word" : undefined}
          transition={morph}
          className="shrink-0"
          style={{
            height: `${s.word}em`,
            width: `${s.word * WORD_ASPECT}em`,
            [variant === "vertical" ? "marginTop" : "marginLeft"]: `${s.gap}em`,
          }}
        >
          <WordArt tone={tone} className="block size-full" />
        </motion.div>
      )}
    </div>
  );
}
