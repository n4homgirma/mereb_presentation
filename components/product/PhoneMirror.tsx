"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { PhoneMirror as Mirror } from "@/lib/show/types";
import { PhoneFlow } from "./PhoneFlow";
import { DEVICE_H, DEVICE_W, IPhone, STATUS_H } from "./IPhone";

export { PHONE_ASPECT } from "./IPhone";


/**
 * An iPhone on the big screen showing exactly what the paired phone shows:
 * same component, same view, tab, method, phone number and scroll position.
 * The PIN arrives only as a count and is drawn as dots.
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
  cover,
  zoom,
}: {
  phone: Mirror;
  paidAt: number | null;
  paidMethod: string | null;
  /** 0..1: scroll at least this far, so the part being used stays in view on the (cropped) mirror */
  focus?: number;
  /**
   * Another screen laid over the mirror (the merchant app before the demo).
   * It fades off in place, so the frame never cross-fades with a second phone
   * and the checkout underneath is already laid out when it shows.
   */
  cover?: React.ReactNode;
  /**
   * The resting zoom of the element marked data-zoom-root around this phone
   * (transform origin top-left): y in stage rem and scale. Lets the scroll
   * keep the right part on screen when the phone is blown up.
   */
  zoom?: { y: number; scale: number };
}) {
  const screen = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState<HTMLDivElement | null>(null);
  const [k, setK] = useState(0);
  const [visibleH, setVisibleH] = useState(DEVICE_H);
  const [contentH, setContentH] = useState(DEVICE_H);
  const zoomRef = useRef(zoom ?? null);
  const measureRef = useRef<() => void>(() => {});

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
      if (!stage || n !== stage || scale <= 0) return;
      // a zoomed frame: where the screen's top really lands, and how big it really is
      const z = zoomRef.current;
      const root = z ? el.closest<HTMLElement>("[data-zoom-root]") : null;
      let realTop = top;
      let s = 1;
      if (z && root) {
        let rootTop = 0;
        let r: HTMLElement | null = root;
        while (r && r !== stage) {
          rootTop += r.offsetTop;
          r = r.offsetParent as HTMLElement | null;
        }
        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        s = z.scale;
        realTop = rootTop + z.y * rem + s * (top - rootTop);
      }
      setVisibleH(Math.min(DEVICE_H, (stage.clientHeight - realTop) / (scale * s)));
    };
    measureRef.current = measure;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    zoomRef.current = zoom ?? null;
    measureRef.current();
  }, [zoom?.y, zoom?.scale]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!content) return;
    const ro = new ResizeObserver(() => setContentH(content.offsetHeight));
    ro.observe(content);
    return () => ro.disconnect();
  }, [content]);


  const maxScroll = Math.max(0, contentH - (visibleH - STATUS_H) + 24);
  const y = -Math.max(phone.scroll, focus) * maxScroll;

  return (
    <IPhone
      screenRef={screen}
      screenProps={cover ? undefined : { "data-testid": "phone-mirror", "data-view": phone.view, "data-method": phone.method, "data-y": Math.round(y) }}
    >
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
          phone={phone.number ?? ""}
          pin={phone.pin ?? 0}
          paidAt={paidAt}
          paidMethod={paidMethod ?? phone.method}
        />
      </motion.div>
      <AnimatePresence initial={false}>
        {cover && (
          <motion.div key="cover" className="absolute inset-0 bg-ui-canvas" exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: "easeOut" }}>
            {cover}
          </motion.div>
        )}
      </AnimatePresence>
    </IPhone>
  );
}
