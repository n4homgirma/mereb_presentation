"use client";

import { motion } from "framer-motion";
import { reportTitle } from "@/content/report";
import { Logo } from "@/components/ui/Logo";
import { rise } from "@/lib/motion";
import { Frame } from "./Frame";

/** The report's title, with the deck's "Soft launch & demo" as a label above it. */
export function TitleSlide() {
  return (
    <Frame center>
      <div className="scrim flex flex-col items-center">
        <motion.div variants={rise}>
          <Logo variant="vertical" shared className="text-[7.5rem]" />
        </motion.div>
        <motion.p variants={rise} className="mt-[3.5rem] text-[1.375rem] font-semibold tracking-[0.28em] text-cloud/70 uppercase">
          {reportTitle.label}
        </motion.p>
        <motion.div variants={rise} className="mt-[2.5rem] h-px w-[6rem] bg-aqua/70" />
        <motion.h1 variants={rise} className="headline mt-[2.5rem] text-[6.5rem] text-cloud">
          {reportTitle.headline}
        </motion.h1>
        <motion.p variants={rise} className="mt-[2rem] text-[2.5rem] font-medium text-aqua">
          {reportTitle.subtitle}
        </motion.p>
        <motion.p variants={rise} className="mt-[3.5rem] flex items-center gap-[1.5rem] text-[1.625rem] text-cloud/85">
          <span>{reportTitle.presenter}</span>
          <span className="text-cloud/35">|</span>
          <span>{reportTitle.date}</span>
        </motion.p>
        <motion.p variants={rise} className="mt-[1.75rem] text-[1.625rem] text-aqua/90 italic">
          {reportTitle.tagline}
        </motion.p>
      </div>
    </Frame>
  );
}
