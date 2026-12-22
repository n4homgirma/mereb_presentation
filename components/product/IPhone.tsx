"use client";

import { useEffect, useLayoutEffect, useRef, useState, type HTMLAttributes, type RefObject } from "react";

/** The phone's CSS viewport its screen content is laid out for. */
export const DEVICE_W = 390;
export const DEVICE_H = 844;
export const STATUS_H = 54;

/** Tailwind's spacing and radius scale at a phone's 16px rem, whatever the stage's root size. */
const PHONE_UNITS = {
  "--spacing": "4px",
  "--radius-sm": "4px",
  "--radius-md": "6px",
  "--radius-lg": "8px",
  "--radius-xl": "12px",
  "--radius-2xl": "16px",
  "--radius-3xl": "24px",
} as React.CSSProperties;

/** iPhone proportions (screen 390×844 pt plus bezel and titanium band). */
export const PHONE_ASPECT = 0.4865;

/**
 * An iPhone: titanium band, side buttons, black bezel, Dynamic Island and a
 * live status-bar clock. Children are laid out in a 390px-wide phone screen
 * (below the status bar) and scaled to fit the frame, so phone UI written in
 * px looks exactly as it does on a real phone. Width comes from the parent.
 *
 * The stage scales the root font size with the window, so rem-based Tailwind
 * spacing (mt-4, size-12, gap-3…) and radii would shrink inside the phone
 * while its px text did not: the screen looked cramped on smaller windows.
 * PHONE_UNITS pins them to a real phone's 16px rem; the frame's scale(k)
 * then sizes everything together.
 */
export function IPhone({
  children,
  screenRef,
  screenProps,
  glass = false,
}: {
  children: React.ReactNode;
  /** see-through screen (the camera is open): status bar turns white */
  glass?: boolean;
  screenRef?: RefObject<HTMLDivElement | null>;
  screenProps?: HTMLAttributes<HTMLDivElement> & Record<`data-${string}`, string | number | undefined>;
}) {
  const own = useRef<HTMLDivElement>(null);
  const screen = screenRef ?? own;
  const [k, setK] = useState(0);
  const [clock, setClock] = useState("");

  useLayoutEffect(() => {
    const el = screen.current;
    if (!el) return;
    const measure = () => setK(el.clientWidth / DEVICE_W);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [screen]);

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, []);

  const btn = "absolute w-[0.4rem] from-zinc-500 to-zinc-300";
  return (
    <div className="relative w-full" style={{ aspectRatio: PHONE_ASPECT }}>
      {/* side buttons: action + volume on the left, side button on the right */}
      <span className={`${btn} top-[11.5%] -left-[0.32rem] h-[3.2%] rounded-l-[0.3rem] bg-gradient-to-r`} />
      <span className={`${btn} top-[17.5%] -left-[0.32rem] h-[6.4%] rounded-l-[0.3rem] bg-gradient-to-r`} />
      <span className={`${btn} top-[25.5%] -left-[0.32rem] h-[6.4%] rounded-l-[0.3rem] bg-gradient-to-r`} />
      <span className={`${btn} top-[21%] -right-[0.32rem] h-[10%] rounded-r-[0.3rem] bg-gradient-to-l`} />

      {/* titanium band */}
      {/* See-through (glass): the band, frame and bezel lose their fill and are
          drawn as rings around the screen instead, so the stage shows through. */}
      <div className={`absolute inset-0 rounded-[13.8%/6.7%] p-[1.1%] ${glass ? "" : "bg-gradient-to-br from-zinc-300 via-zinc-500 to-zinc-700 shadow-[0_4rem_8rem_-2rem_rgba(0,0,0,0.75)]"}`}>
        <div className={`h-full rounded-[13.2%/6.4%] p-[0.8%] ${glass ? "" : "bg-zinc-950 ring-1 ring-white/10"}`}>
          {/* black bezel */}
          <div className={`h-full rounded-[12.6%/6.1%] p-[2.4%] ${glass ? "" : "bg-black"}`}>
            <div ref={screen} className={`relative h-full overflow-hidden rounded-[11.4%/5.3%] transition-colors duration-700 ${glass ? "bg-white/[0.03]" : "bg-ui-canvas"}`}
              style={glass && k > 0 ? { boxShadow: glassRings(k) } : undefined}
              data-glass={glass ? "yes" : undefined}
              {...screenProps}
            >
              {glass && (
                // glass sheen
                <span className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(125deg,rgba(255,255,255,0.14),rgba(255,255,255,0)_38%,rgba(255,255,255,0)_70%,rgba(255,255,255,0.06))]" />
              )}
              {k > 0 && (
                <div className="absolute top-0 left-0 origin-top-left" style={{ width: DEVICE_W, height: DEVICE_H, transform: `scale(${k})`, ...PHONE_UNITS }}>
                  {/* status bar + Dynamic Island */}
                  <div
                    className={`absolute inset-x-0 top-0 z-10 flex items-center justify-between px-[34px] text-[16px] font-semibold transition-colors duration-700 ${glass ? "bg-transparent text-white" : "bg-ui-canvas text-ui-ink"}`}
                    style={{ height: STATUS_H }}
                  >
                    <span className="tabular w-[60px] text-center">{clock}</span>
                    <span className="absolute top-[11px] left-1/2 h-[34px] w-[122px] -translate-x-1/2 rounded-full bg-black" />
                    <span className="flex w-[60px] items-center justify-center gap-[6px]">
                      <span className="flex items-end gap-[2px]">
                        {[5, 7, 9, 11].map((h) => (
                          <span key={h} className="w-[3px] rounded-[1px] bg-current" style={{ height: h }} />
                        ))}
                      </span>
                      <span className="h-[12px] w-[24px] rounded-[4px] border border-current/45 p-[1.5px]">
                        <span className="block h-full w-[78%] rounded-[2px] bg-current" />
                      </span>
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 overflow-hidden" style={{ top: STATUS_H }}>
                    {children}
                  </div>
                  <span className={`absolute bottom-[8px] left-1/2 z-10 h-[5px] w-[134px] -translate-x-1/2 rounded-full ${glass ? "bg-white/80" : "bg-ui-ink/80"}`} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The frame as rings around a see-through screen (k = screen px per device px). */
function glassRings(k: number) {
  const w = DEVICE_W * k; // screen width
  const bezel = (w / (1 - 0.048)) * 0.024;
  const frame = bezel + (w / 0.952 / (1 - 0.016)) * 0.008;
  const band = frame + (w / 0.952 / 0.984 / (1 - 0.022)) * 0.011;
  return [
    "inset 0 0 6rem rgba(0,0,0,0.5)",
    `0 0 0 ${bezel}px rgba(0,0,0,1)`,
    `0 0 0 ${frame}px rgba(9,9,11,1)`,
    `0 0 0 ${band}px rgba(150,150,160,1)`,
    `0 4rem 8rem -2rem rgba(0,0,0,0.6)`,
  ].join(", ");
}
