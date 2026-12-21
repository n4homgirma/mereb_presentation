"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { PhoneMirror as Mirror } from "@/lib/show/types";
import { PhoneFlow } from "./PhoneFlow";
import { DEVICE_H, DEVICE_W, IPhone, STATUS_H } from "./IPhone";

export { PHONE_ASPECT } from "./IPhone";


const dots = (n: number) => "•".repeat(n).replace(/(.{3})(?=.)/g, "$1 ");

/**
 * An iPhone on the big screen showing exactly what the paired phone shows:
 * same component, same view, tab, method and scroll position. The phone
 * number arrives only as a digit count and is drawn as dots.
 *
 * The checkout is laid out at phone size (390px) and scaled to the frame.
 * The phone may stand taller than the stage (rising from its bottom edge),
 * so scrolling is mapped onto the part of the screen that is actually visible.
 */
export function PhoneMirror({
  phone,
  paidAt,
  paidMethod,
  focus = 0,
}: {
  phone: Mirror;
  paidAt: number | null;
  paidMethod: string | null;
  /** 0..1: scroll at least this far, so the part being used stays in view on the (cropped) mirror */
  focus?: number;
}) {
  const screen = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState<HTMLDivElement | null>(null);
  const [k, setK] = useState(0);
  const [visibleH, setVisibleH] = useState(DEVICE_H);
  const [contentH, setContentH] = useState(DEVICE_H);

  useLayoutEffect(() => {
    const el = screen.current;
    if (!el) return;
    const measure = () => {
      const scale = el.clientWidth / DEVICE_W;
      setK(scale);
      // Layout offsets ignore transforms, so this is the resting position,
      // not wherever the entrance animation happens to be.
      const stage = el.closest<HTMLElement>(".stage");
      let top = 0;
      let n: HTMLElement | null = el;
      while (n && n !== stage) {
        top += n.offsetTop;
        n = n.offsetParent as HTMLElement | null;
      }
      if (stage && n === stage && scale > 0) setVisibleH(Math.min(DEVICE_H, (stage.clientHeight - top) / scale));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!content) return;
    const ro = new ResizeObserver(() => setContentH(content.offsetHeight));
    ro.observe(content);
    return () => ro.disconnect();
  }, [content]);


  const maxScroll = Math.max(0, contentH - (visibleH - STATUS_H) + 24);
  const y = -Math.max(phone.scroll, focus) * maxScroll;

  return (
    <IPhone screenRef={screen} screenProps={{ "data-testid": "phone-mirror", "data-view": phone.view, "data-method": phone.method, "data-y": Math.round(y) }}>
      <motion.div
        ref={setContent}
        animate={{ y }}
        transition={{ type: "spring", stiffness: 140, damping: 26 }}
        className="px-3 pt-2 pb-6 text-[15px] text-ui-ink"
        // a picture of the phone: never focusable, never clickable
        inert
      >
        <PhoneFlow
          mirror
          view={phone.view}
          tab={phone.tab}
          method={phone.method}
          phone={dots(phone.digits)}
          pin={phone.pin ?? 0}
          paidAt={paidAt}
          paidMethod={paidMethod ?? phone.method}
        />
      </motion.div>
    </IPhone>
  );
}
