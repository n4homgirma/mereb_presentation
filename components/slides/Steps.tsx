"use client";

import { motion } from "framer-motion";
import { IconBadge, type IconName } from "@/components/ui/Icon";
import { drawX, rise, stagger } from "@/lib/motion";

/**
 * A row of steps strung on one thread — the woven net in miniature.
 * Used by "Getting started" (3) and "What happens when a customer pays" (5).
 */
export function Steps({
  steps,
  numbered = false,
  size = "md",
}: {
  steps: { icon: IconName; title: string; body: string }[];
  numbered?: boolean;
  size?: "md" | "lg";
}) {
  const lg = size === "lg";
  return (
    <div className="relative">
      <motion.div
        variants={drawX}
        className={`absolute right-[4rem] left-[4rem] h-px origin-left bg-aqua/30 ${lg ? "top-[3rem]" : "top-[2.375rem]"}`}
      />
      <motion.ol
        variants={stagger(lg ? 0.18 : 0.14, 0.15)}
        className="relative grid gap-[3rem]"
        style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
      >
        {steps.map((s, i) => (
          <motion.li key={s.title} variants={rise} className="flex flex-col items-center text-center">
            <IconBadge name={s.icon} size={size} />
            <h3
              className={`mt-[2.25rem] leading-[1.15] font-bold tracking-headline text-cloud ${lg ? "text-[2.5rem]" : "text-[1.875rem]"} text-balance`}
            >
              {numbered && <span className="tabular mr-[0.75rem] text-aqua">{i + 1}.</span>}
              {s.title}
            </h3>
            <p className={`mt-[1.25rem] leading-[1.45] text-cloud/75 ${lg ? "max-w-[28rem] text-[1.75rem]" : "max-w-[19rem] text-[1.5rem]"}`}>
              {s.body}
            </p>
          </motion.li>
        ))}
      </motion.ol>
    </div>
  );
}
