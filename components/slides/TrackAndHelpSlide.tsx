"use client";

import { motion } from "framer-motion";
import { trackAndHelp } from "@/content/deck";
import { IconBadge } from "@/components/ui/Icon";
import { Eyebrow } from "@/components/ui/Text";
import { rise, stagger } from "@/lib/motion";
import { Frame } from "./Frame";

export function TrackAndHelpSlide() {
  return (
    <Frame>
      <div className="scrim w-full">
        <Eyebrow>{trackAndHelp.eyebrow}</Eyebrow>
        <motion.h2 variants={rise} className="headline mt-[2rem] text-[5.5rem] text-cloud">
          {trackAndHelp.headline}
        </motion.h2>
        <motion.div variants={stagger(0.18, 0.1)} className="mt-[4.5rem] grid grid-cols-2 gap-[2.5rem]">
          {trackAndHelp.columns.map((c) => (
            <motion.section key={c.title} variants={rise} className="rounded-[1.25rem] border border-cloud/15 bg-deep/60 px-[3.5rem] py-[3.25rem]">
              <div className="flex items-center gap-[1.75rem]">
                <IconBadge name={c.icon} size="lg" />
                <h3 className="text-[2.75rem] leading-[1.15] font-bold tracking-headline text-cloud">{c.title}</h3>
              </div>
              <motion.ul variants={stagger(0.08, 0.2)} className="mt-[2.5rem] flex flex-col gap-[1.25rem]">
                {c.bullets.map((b) => (
                  <motion.li key={b} variants={rise} className="flex items-center gap-[1.25rem] text-[1.875rem] leading-[1.4] text-cloud/85">
                    <span className="size-[0.5rem] shrink-0 rounded-full bg-aqua" />
                    {b}
                  </motion.li>
                ))}
              </motion.ul>
            </motion.section>
          ))}
        </motion.div>
      </div>
    </Frame>
  );
}
