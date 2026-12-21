"use client";

import { motion, type Variants } from "framer-motion";
import { merchantFeatures, merchantIntro } from "@/content/merchant";
import { firstTransaction } from "@/content/deck";
import { useShow } from "@/components/show/context";
import { Eyebrow } from "@/components/ui/Text";
import { Icon } from "@/components/ui/Icon";
import { rise } from "@/lib/motion";

/** Intro: the picture (MacBook + iPhone) is the merchant scene behind; this is the title. */
export function MerchantIntroSlide() {
  return (
    <div className="absolute top-[8.5rem] left-[10rem] right-[10rem]">
      <Eyebrow>{merchantIntro.eyebrow}</Eyebrow>
      <motion.h2 variants={rise} className="headline mt-[1.25rem] text-[4.5rem] text-cloud">
        {merchantIntro.headline}
      </motion.h2>
    </div>
  );
}

/** Outro: back out to the MacBook and iPhone. Next, a hand taps "Scan QR". */
export function MerchantOutroSlide() {
  return (
    <div className="absolute top-[8.5rem] left-[10rem] right-[10rem]" data-testid="merchants-out">
      <Eyebrow>{firstTransaction.eyebrow}</Eyebrow>
      <motion.h2 variants={rise} className="headline mt-[1rem] text-[3rem] text-cloud">
        {firstTransaction.line1}
      </motion.h2>
      <motion.p variants={rise} transition={{ delay: 0.4 }} className="headline mt-[0.25rem] text-[3rem] text-aqua">
        {firstTransaction.line2}
      </motion.p>
    </div>
  );
}

/** One slide per sidenav item: the text on the right of the zoomed dashboard. */
export function featureSlide(index: number) {
  function MerchantFeatureSlide() {
    const { local } = useShow();
    const f = merchantFeatures[index];
    // Coming in from the intro, wait for the login click and the zoom.
    const delay = index === 0 && local.dir === 1 ? 2.5 : 0.25;
    const v: Variants = {
      initial: { opacity: 0, y: 26 },
      enter: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 110, damping: 20, delay } },
      exit: { opacity: 0, y: -14, transition: { duration: 0.25 } },
    };
    return (
      <div className="absolute inset-y-0 right-[8rem] left-[64rem] flex items-center" data-testid="feature" data-nav={f.nav}>
        <motion.div variants={v}>
          <p className="flex items-center gap-[1rem]">
            <span className="inline-flex size-[3.2rem] items-center justify-center rounded-full border border-aqua/40 bg-aqua/10 text-aqua">
              <Icon name={f.icon} className="size-[1.6rem]" />
            </span>
            <span className="text-[1.6rem] font-semibold text-cloud">{f.nav}</span>
            <span className="tabular ml-auto text-[1.125rem] tracking-[0.2em] text-cloud/45">
              {String(index + 1).padStart(2, "0")} / {String(merchantFeatures.length).padStart(2, "0")}
            </span>
          </p>
          <h2 className="headline mt-[2.25rem] text-[4.75rem] text-cloud">{f.headline}</h2>
          <p className="mt-[1.75rem] text-[1.9rem] leading-[1.45] text-cloud/75">{f.body}</p>
        </motion.div>
      </div>
    );
  }
  return MerchantFeatureSlide;
}
