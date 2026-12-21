"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { connected } from "@/content/deck";
import { Icon } from "@/components/ui/Icon";
import { Eyebrow } from "@/components/ui/Text";
import { rise, stagger } from "@/lib/motion";
import { Frame } from "./Frame";

/** Keep hyphenated words from breaking across lines. */
function NoBreak({ text }: { text: string }) {
  return text.split(/(\S*-\S*)/).map((part, i) =>
    part.includes("-") ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

const pop = {
  initial: { scale: 0, opacity: 0 },
  enter: { scale: 1, opacity: 1, transition: { type: "spring", stiffness: 260, damping: 16, delay: 0.25 } },
  exit: { opacity: 0 },
} as const;

/** The service's logo on a white tile (it carries the name); without one, a check mark and the name. */
function ServiceBadge({ logo, name }: { logo?: string; name: string }) {
  const [failed, setFailed] = useState(false);
  if (logo && !failed) {
    return (
      <motion.span variants={pop} className="inline-flex h-[7rem] w-[12.5rem] shrink-0 items-center justify-center rounded-[1rem] bg-white px-[0.9rem] py-[0.5rem]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt={`${name} logo`} className="max-h-full max-w-full object-contain" onError={() => setFailed(true)} />
      </motion.span>
    );
  }
  return (
    <>
      <motion.span variants={pop} className="inline-flex size-[3rem] items-center justify-center rounded-full bg-aqua text-deep">
        <Icon name="check" className="size-[1.75rem] [stroke-width:2.6]" />
      </motion.span>
      <h3 className="text-[3rem] leading-[1.15] font-extrabold tracking-headline text-cloud">{name}</h3>
    </>
  );
}

export function ConnectedSlide() {
  return (
    <Frame>
      <div className="scrim w-full">
        <Eyebrow>{connected.eyebrow}</Eyebrow>
        <motion.h2 variants={rise} className="headline mt-[1.75rem] text-[4.5rem] text-cloud">
          {connected.headline}
        </motion.h2>
        <motion.p variants={rise} className="mt-[1.75rem] max-w-[92rem] text-[1.75rem] leading-[1.45] text-cloud/75">
          {connected.intro}
        </motion.p>
        <motion.ul variants={stagger(0.16, 0.15)} className="mt-[3rem] grid grid-cols-2 gap-[2.5rem]">
          {connected.services.map((s) => (
            <motion.li key={s.name} variants={rise} className="rounded-[1.25rem] border border-aqua/30 bg-deep/60 px-[3rem] py-[2.25rem]">
              <div className="flex items-center gap-[1.25rem]">
                <ServiceBadge logo={s.logo} name={s.name} />
              </div>
              <p className="mt-[1.25rem] text-[1.5rem] leading-[1.5] text-cloud/75"><NoBreak text={s.body} /></p>
            </motion.li>
          ))}
        </motion.ul>
        <motion.p
          variants={rise}
          className="mt-[2.25rem] rounded-[1.25rem] bg-anchor/70 px-[3rem] py-[1.5rem] text-[1.625rem] leading-[1.4] font-semibold text-cloud"
        >
          {connected.band}
        </motion.p>
      </div>
    </Frame>
  );
}
