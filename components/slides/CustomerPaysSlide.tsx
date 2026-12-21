"use client";

import { motion } from "framer-motion";
import { customerPays } from "@/content/deck";
import { Eyebrow } from "@/components/ui/Text";
import { rise } from "@/lib/motion";
import { Frame } from "./Frame";
import { Steps } from "./Steps";

export function CustomerPaysSlide() {
  return (
    <Frame>
      <div className="scrim w-full">
        <Eyebrow>{customerPays.eyebrow}</Eyebrow>
        <motion.h2 variants={rise} className="headline mt-[2rem] text-[5.5rem] text-cloud">
          {customerPays.headline}
        </motion.h2>
        <div className="mt-[5rem]">
          <Steps steps={customerPays.steps} />
        </div>
        <motion.p variants={rise} className="mt-[5rem] border-l-2 border-aqua pl-[2rem] text-[1.875rem] leading-[1.45] text-cloud/85">
          {customerPays.note}
        </motion.p>
      </div>
    </Frame>
  );
}
