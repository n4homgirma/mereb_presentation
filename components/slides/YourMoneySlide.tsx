"use client";

import { motion } from "framer-motion";
import { yourMoney } from "@/content/deck";
import { IconBadge } from "@/components/ui/Icon";
import { Eyebrow } from "@/components/ui/Text";
import { rise, stagger } from "@/lib/motion";
import { Frame } from "./Frame";

export function YourMoneySlide() {
  return (
    <Frame>
      <div className="scrim w-full">
        <Eyebrow>{yourMoney.eyebrow}</Eyebrow>
        <motion.h2 variants={rise} className="headline mt-[2rem] text-[5.5rem] text-cloud">
          {yourMoney.headline}
        </motion.h2>
        <div className="mt-[4.5rem] grid grid-cols-[1fr_40rem] items-stretch gap-[5rem]">
          <motion.ul variants={stagger(0.14, 0.1)} className="flex flex-col gap-[2.75rem]">
            {yourMoney.rows.map((r) => (
              <motion.li key={r.title} variants={rise} className="flex items-start gap-[2rem]">
                <IconBadge name={r.icon} />
                <div>
                  <h3 className="text-[2.25rem] leading-[1.15] font-bold tracking-headline text-cloud">{r.title}</h3>
                  <p className="mt-[0.625rem] text-[1.625rem] leading-[1.45] text-cloud/75">{r.body}</p>
                </div>
              </motion.li>
            ))}
          </motion.ul>
          <motion.div
            variants={rise}
            className="flex flex-col rounded-[1.5rem] border border-aqua/30 bg-anchor/60 px-[3.25rem] py-[3rem]"
          >
            <p className="text-[1.375rem] font-medium text-cloud/70">{yourMoney.card.label}</p>
            <p className="headline mt-[1rem] text-[3.5rem] text-cloud">{yourMoney.card.title}</p>
            <motion.ul variants={stagger(0.1, 0.4)} className="mt-[2.5rem] flex flex-col gap-[1.25rem]">
              {yourMoney.card.bullets.map((b) => (
                <motion.li key={b} variants={rise} className="flex items-center gap-[1rem] text-[1.75rem] text-cloud/90">
                  <span className="size-[0.5rem] shrink-0 rounded-full bg-aqua" />
                  {b}
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
        </div>
      </div>
    </Frame>
  );
}
