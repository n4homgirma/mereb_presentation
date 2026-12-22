"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { LayoutGroup, MotionConfig, motion } from "framer-motion";
import { SLIDES } from "@/components/slides";
import { MerchantScene } from "@/components/merchant/MerchantScene";
import { ShowContext, type Local, type ShowContextValue } from "@/components/show/context";
import type { ShowState } from "@/lib/show/types";
import { stage } from "@/lib/brand";

/**
 * A live thumbnail of the slide on the big screen: the real slide component,
 * laid out at 1920×1080 (1rem = 16px, as on the stage) and scaled to fit.
 * Animations are off, so it shows each slide in its finished state.
 */
export function SlidePreview({ show }: { show: ShowState }) {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setK(el.clientWidth / stage.width);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const def = SLIDES[show.slide] ?? SLIDES[0];
  const value = useMemo<ShowContextValue>(() => {
    const paid = show.phase === "paid";
    const local: Local = {
      slide: show.slide,
      phase: paid ? "approved" : show.phase === "armed" ? "armed" : "standby",
      paidAt: paid ? show.paidAt : null,
      method: paid ? show.method : null,
      quiet: true,
      waveKey: 0,
      dir: 1,
      from: show.slide,
      scanned: false,
    };
    return { local, prefs: { hideUrl: true }, link: "live", mode: "deck", phoneUrls: [], phone: show.phone };
  }, [show.slide, show.phase, show.paidAt, show.method, show.phone]);

  const { Component } = def;
  return (
    <div
      ref={box}
      className="relative aspect-video w-full overflow-hidden rounded-2xl bg-deep bg-[radial-gradient(ellipse_110%_85%_at_50%_0%,var(--mp-anchor)_0%,var(--mp-deep)_72%)] ring-1 ring-cloud/15"
      data-testid="slide-preview"
      data-slide-id={def.id}
      aria-label={`On screen: ${def.label}`}
    >
      {k > 0 && (
        <div
          className="pointer-events-none absolute top-0 left-0 origin-top-left text-cloud"
          style={{ width: stage.width, height: stage.height, transform: `scale(${k})` }}
          inert
        >
          <ShowContext.Provider value={value}>
            {/* no motion: each slide appears finished, and nothing glides between them */}
            <MotionConfig reducedMotion="always" transition={{ duration: 0 }}>
              <LayoutGroup id="slide-preview">
                {def.scene === "merchant" && <MerchantScene />}
                <motion.section key={def.id} initial="enter" animate="enter" className="absolute inset-0">
                  <Component />
                </motion.section>
              </LayoutGroup>
            </MotionConfig>
          </ShowContext.Provider>
        </div>
      )}
    </div>
  );
}
