"use client";

import { motion } from "framer-motion";
import { title } from "@/content/deck";
import { Logo } from "@/components/ui/Logo";
import { rise } from "@/lib/motion";
import { Frame } from "./Frame";

export function TitleSlide() {
  return (
    <Frame center>
      <div className="scrim flex flex-col items-center">
        <motion.div variants={rise}>
          <Logo variant="vertical" shared className="text-[10rem]" />
        </motion.div>
        <motion.div variants={rise} className="mt-[4rem] h-px w-[6rem] bg-aqua/70" />
        <motion.h1 variants={rise} className="headline mt-[4rem] text-[7.5rem] whitespace-pre-line text-cloud">
          {title.headline}
        </motion.h1>
        <motion.p variants={rise} className="mt-[3.5rem] text-[1.375rem] font-semibold tracking-[0.28em] text-cloud/70">
          {title.date}
        </motion.p>
      </div>
    </Frame>
  );
}
