"use client";

import { motion } from "framer-motion";
import { whatIs } from "@/content/deck";
import { IconBadge } from "@/components/ui/Icon";
import { Eyebrow } from "@/components/ui/Text";
import { rise, stagger } from "@/lib/motion";
import { Frame } from "./Frame";

export function WhatIsSlide() {
  return (
    <Frame>
      <div className="scrim grid w-full grid-cols-[1fr_44rem] items-center gap-[7rem]">
        <div>
          <Eyebrow>{whatIs.eyebrow}</Eyebrow>
          <motion.h2 variants={rise} className="headline mt-[2rem] text-[6rem] text-cloud">
            {whatIs.headline}
          </motion.h2>
          <motion.p variants={rise} className="mt-[3rem] text-[2.5rem] leading-[1.35] font-medium text-cloud">
            {whatIs.lead}
          </motion.p>
          <motion.p variants={rise} className="mt-[2rem] text-[1.75rem] leading-[1.5] text-cloud/70">
            {whatIs.body}
          </motion.p>
        </div>
        <motion.ul variants={stagger(0.1, 0.25)} className="grid grid-cols-2 gap-[1.5rem]">
          {whatIs.tiles.map((t) => (
            <motion.li
              key={t.label}
              variants={rise}
              className="flex flex-col items-center gap-[1.75rem] rounded-[1.25rem] border border-cloud/15 bg-deep/60 px-[1.5rem] py-[3rem] text-center"
            >
              <IconBadge name={t.icon} size="lg" />
              <span className="text-[1.75rem] leading-[1.2] font-bold tracking-headline text-cloud">{t.label}</span>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </Frame>
  );
}
