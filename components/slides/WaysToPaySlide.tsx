"use client";

import { motion } from "framer-motion";
import { waysToPay } from "@/content/deck";
import { IconBadge } from "@/components/ui/Icon";
import { Eyebrow } from "@/components/ui/Text";
import { rise, stagger } from "@/lib/motion";
import { Frame } from "./Frame";

export function WaysToPaySlide() {
  return (
    <Frame>
      <div className="scrim w-full">
        <Eyebrow>{waysToPay.eyebrow}</Eyebrow>
        <motion.h2 variants={rise} className="headline mt-[2rem] text-[5.5rem] text-cloud">
          {waysToPay.headline}
        </motion.h2>
        <motion.ul variants={stagger(0.14, 0.1)} className="mt-[4.5rem] grid grid-cols-3 gap-[2.5rem]">
          {waysToPay.methods.map((m) => (
            <motion.li key={m.title} variants={rise} className="rounded-[1.25rem] border border-cloud/15 bg-deep/60 px-[3rem] py-[3rem]">
              <IconBadge name={m.icon} size="lg" />
              <h3 className="mt-[2.25rem] text-[2.5rem] leading-[1.15] font-bold tracking-headline text-cloud">{m.title}</h3>
              <p className="mt-[1.25rem] text-[1.625rem] leading-[1.5] text-cloud/75">{m.body}</p>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </Frame>
  );
}
