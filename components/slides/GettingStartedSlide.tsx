"use client";

import { motion } from "framer-motion";
import { gettingStarted } from "@/content/deck";
import { Eyebrow } from "@/components/ui/Text";
import { rise } from "@/lib/motion";
import { Frame } from "./Frame";
import { Steps } from "./Steps";

export function GettingStartedSlide() {
  return (
    <Frame>
      <div className="scrim w-full">
        <Eyebrow>{gettingStarted.eyebrow}</Eyebrow>
        <motion.h2 variants={rise} className="headline mt-[2rem] text-[5.5rem] text-cloud">
          {gettingStarted.headline}
        </motion.h2>
        <div className="mt-[6rem]">
          <Steps steps={gettingStarted.steps} numbered size="lg" />
        </div>
      </div>
    </Frame>
  );
}
