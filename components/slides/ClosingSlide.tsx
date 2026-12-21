"use client";

import { motion } from "framer-motion";
import { closing } from "@/content/deck";
import { Icon } from "@/components/ui/Icon";
import { drawX, rise, stagger } from "@/lib/motion";
import { Frame } from "./Frame";

export function ClosingSlide() {
  return (
    <Frame>
      <div className="scrim max-w-[100rem]">
        <motion.span
          variants={{
            initial: { scale: 0.6, opacity: 0 },
            enter: { scale: 1, opacity: 1, transition: { type: "spring", stiffness: 200, damping: 16 } },
            exit: { opacity: 0 },
          }}
          className="inline-flex size-[5.5rem] items-center justify-center rounded-full bg-aqua text-deep"
        >
          <Icon name="check" className="size-[3rem] [stroke-width:2.4]" />
        </motion.span>
        <motion.h2 variants={rise} className="headline mt-[3.5rem] text-[7.5rem] text-cloud">
          {closing.headline}
        </motion.h2>
        <motion.div variants={drawX} className="mt-[3.5rem] h-[2px] w-[8rem] origin-left bg-aqua" />
        <motion.ul variants={stagger(0.15, 0.1)} className="mt-[2.75rem] flex flex-col gap-[0.75rem]">
          {closing.lines.map((l) => (
            <motion.li key={l} variants={rise} className="text-[2.25rem] leading-[1.4] text-cloud/80">
              {l}
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </Frame>
  );
}
