"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SLIDES } from "@/components/slides";
import { useShow } from "@/components/show/context";
import { Dashboard } from "@/components/product/Dashboard";
import { MacBook } from "@/components/product/MacBook";
import { PrimaryButton } from "@/components/product/Bits";
import { Logo } from "@/components/ui/Logo";
import { PhoneMirror } from "@/components/product/PhoneMirror";
import { activeStep, demoPhone, OPEN_CHECKOUT_MS } from "@/components/show/demoPhone";
import { merchantFeatures, merchantIntro, merchantOutro } from "@/content/merchant";
import type { PhoneMirror as PhoneMirrorState } from "@/lib/show/types";

/**
 * The persistent picture behind the merchant section AND the live demo.
 * It stays mounted across those slides, so the MacBook, the iPhone and the
 * camera move continuously, with no hand-over between two copies:
 *
 *   intro   — MacBook (login) with an iPhone beside it
 *   → first feature: a cursor glides to Login and clicks, the dashboard
 *     loads, the camera zooms right in on the sidenav
 *   → each feature: the spotlight moves to that sidenav item, the camera pans
 *   outro   — back out to the MacBook (dashboard) and the iPhone, whose
 *             button now reads "Open checkout"; the cursor rests on the MacBook
 *   → live demo: the cursor glides to that button and clicks (tap), then the
 *     MacBook fades and the iPhone moves to the left, straight on the
 *     checkout (live): no pairing QR. It mirrors the presenter's phone once
 *     that phone is on the demo, while the demo slide narrates on the right
 */
type Target = "intro" | "zoomed" | "outro" | "live";
type Step = "intro" | "cursor" | "clicked" | "zoomed" | "outro" | "tap" | "live";

const ZOOM = 3;
const STAGE_H = 67.5;
/** where the sidenav's left edge and the spotlit item land, in stage rem */
const TARGET_X = 4;
const TARGET_Y = 34;
const TOP_LIMIT = 5.5;
/** where the right-hand shade starts: just past the zoomed sidenav's right edge (stage rem) */
const SHADE_LEFT = 31;

/**
 * The iPhone is laid out once, big on the left (left 9, top 9, 36 wide,
 * transform origin top-left), and moved with x / y / scale:
 */
/** the PIN moment: the phone grows and rises (stage rem, scale) */
const PIN_ZOOM = { y: -8, scale: 1.35 };
const SIDE_Y = 15.5; // fallback; measured so the phone's bottom lines up with the MacBook's
const SPOT = {
  side: { x: "78rem", y: `${SIDE_Y}rem`, scale: 0.5 }, // beside the MacBook: left 87, 18 wide
  left: { x: "0rem", y: "0rem", scale: 1 }, // the live mirror
  pin: { x: "-1rem", y: `${PIN_ZOOM.y}rem`, scale: PIN_ZOOM.scale }, // the PIN: blown up, the keypad fills the screen
};
/** stage rem: where the cursor rests on the MacBook */
const CURSOR_REST = { x: 52, y: 47 };
/** the phone's Open checkout button, with the phone at SIDE_Y (moves with it) */
const TAP_BUTTON = { x: 96, y: 56.6 };

export function MerchantScene() {
  const { local, phone: real } = useShow();
  const def = SLIDES[local.slide];
  const feature = def?.feature;
  const target: Target =
    typeof feature === "number" ? "zoomed" : def?.id === "merchants-out" ? "outro" : def?.id === "live-phone" ? "live" : "intro";
  const nav = typeof feature === "number" ? merchantFeatures[feature]?.nav : undefined;
  // what the phone's checkout shows (the paired phone, or a stand-in)
  const phoneState = demoPhone(real, local);

  const [step, setStep] = useState<Step>(target);
  const prev = useRef(target);
  const timers = useRef<number[]>([]);
  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clear, []);

  useEffect(() => {
    const from = prev.current;
    prev.current = target;
    if (from === target) return;
    clear();
    if (target === "intro" || target === "outro") {
      setStep(target);
      return;
    }
    if (target === "live") {
      // From the outro the cursor taps Open checkout first; otherwise straight to the checkout.
      if (from !== "outro") {
        setStep("live");
        return;
      }
      setStep("tap");
      timers.current.push(window.setTimeout(() => setStep("live"), OPEN_CHECKOUT_MS));
      return;
    }
    if (from !== "intro") {
      setStep("zoomed"); // back from the outro: already logged in
      return;
    }
    // intro → first feature: log in, then zoom
    setStep("cursor");
    timers.current.push(
      window.setTimeout(() => setStep("clicked"), 1150),
      window.setTimeout(() => setStep("zoomed"), 1900),
    );
  }, [target]);

  const loggedIn = step !== "intro" && step !== "cursor";
  const zoomed = step === "zoomed";
  const macGone = step === "live";
  const phoneShown = step !== "clicked" && step !== "zoomed";
  // beside the MacBook, the phone's bottom sits on the MacBook's bottom (measured below)
  const [sideY, setSideY] = useState(SIDE_Y);
  const side = sideY === SIDE_Y ? SPOT.side : { ...SPOT.side, y: `${sideY}rem` };
  // the PIN screen is the moment: zoom in on it until the payment fires
  const pinZoom = step === "live" && phoneState.view === "pin" && local.phase !== "processing" && local.phase !== "approved";
  const spot = pinZoom ? SPOT.pin : step === "live" ? SPOT.left : side;
  const tapY = TAP_BUTTON.y + (sideY - SIDE_Y);

  // ── camera: measured from where things actually are ────────────────
  const root = useRef<HTMLDivElement>(null);
  const [cam, setCam] = useState({ x: 0, y: 0, s: 1 });
  const [cursorAt, setCursorAt] = useState<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    const r = root.current;
    if (!r) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const at = (el: Element | null) => {
      let x = 0;
      let y = 0;
      let n = el as HTMLElement | null;
      while (n && n !== r) {
        x += n.offsetLeft;
        y += n.offsetTop;
        n = n.offsetParent as HTMLElement | null;
      }
      return n === r ? { x: x / rem, y: y / rem } : null;
    };

    const btn = r.querySelector<HTMLElement>("[data-login]");
    const b = at(btn);
    if (b && btn) setCursorAt({ x: b.x + btn.offsetWidth / rem / 2, y: b.y + btn.offsetHeight / rem / 2 });

    // phone bottom = MacBook bottom: the phone is laid out at top 9rem and scaled by SPOT.side.scale
    const macEl = r.querySelector<HTMLElement>("[data-mac]");
    const phoneEl = r.parentElement?.querySelector<HTMLElement>('[data-testid="merchant-phone"]');
    const macAt = at(macEl);
    if (macEl && macAt && phoneEl) {
      const bottom = macAt.y + macEl.offsetHeight / rem;
      const y = bottom - SPOT.side.scale * (phoneEl.offsetHeight / rem) - 9;
      setSideY((v) => (Math.abs(v - y) < 0.01 ? v : y));
    }

    if (!zoomed || !nav) {
      setCam({ x: 0, y: 0, s: 1 });
      return;
    }
    const item = r.querySelector<HTMLElement>(`[data-nav="${CSS.escape(nav)}"]`);
    const aside = at(r.querySelector("aside"));
    const it = at(item);
    const screen = at(r.querySelector("[data-mac-screen]"));
    if (!item || !aside || !it || !screen || !macEl || !macAt) return;
    const cy = it.y + item.offsetHeight / rem / 2;
    let y = Math.min(TARGET_Y - ZOOM * cy, TOP_LIMIT - ZOOM * screen.y);
    // the MacBook always runs off the bottom of the window (past any letterbox band), never ends above it
    const windowBottom = STAGE_H + Math.max(0, (window.innerHeight / rem - STAGE_H) / 2);
    const macBottom = macAt.y + macEl.offsetHeight / rem;
    y = Math.max(y, windowBottom - ZOOM * macBottom);
    setCam({ x: TARGET_X - ZOOM * aside.x, y, s: ZOOM });
  }, [zoomed, nav, loggedIn, phoneShown]);

  return (
    <div className="absolute inset-0" data-scene="merchant" data-step={step} data-focus={zoomed ? nav : ""}>
      {/* the camera */}
      <motion.div
        ref={root}
        className="absolute inset-0"
        style={{ transformOrigin: "0 0" }}
        initial={false}
        animate={{ x: `${cam.x}rem`, y: `${cam.y}rem`, scale: cam.s }}
        transition={{ type: "spring", stiffness: 38, damping: 15, mass: 1.2 }}
      >
        <motion.div
          data-mac
          className="absolute top-[21rem] left-[7rem] w-[72rem]"
          initial={{ opacity: 0, y: 40 }}
          animate={macGone ? { opacity: 0, y: 0, scale: 0.96 } : { opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={macGone ? { duration: 0.6 } : { type: "spring", stiffness: 70, damping: 18, delay: 0.15 }}
        >
          <MacBook>
            <AnimatePresence initial={false}>
              {!loggedIn ? (
                <motion.div key="login" className="absolute inset-0" exit={{ opacity: 0, transition: { duration: 0.35 } }}>
                  <DesktopLogin pressed={step === "cursor"} />
                </motion.div>
              ) : (
                <motion.div
                  key="dash"
                  className="absolute inset-0 text-[0.553rem]"
                  initial={{ opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.45 }}
                >
                  <Dashboard paid={local.phase === "approved"} paidAt={local.paidAt} method={local.method} focusNav={zoomed ? nav : undefined} />
                </motion.div>
              )}
            </AnimatePresence>
          </MacBook>
        </motion.div>

        {/* the cursor: glides to Login and clicks */}
        <AnimatePresence>
          {cursorAt && (step === "cursor" || step === "clicked") && (
            <motion.div
              key="cursor"
              className="pointer-events-none absolute z-30"
              style={{ left: 0, top: 0 }}
              initial={{ x: `${cursorAt.x + 16}rem`, y: `${cursorAt.y + 10}rem`, opacity: 0 }}
              animate={{ x: `${cursorAt.x - 0.3}rem`, y: `${cursorAt.y - 0.2}rem`, opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              data-testid="cursor"
            >
              <Cursor click={step === "clicked"} clickDelay={0} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* the iPhone: beside the MacBook → left, on the checkout (live mirror) */}
      <AnimatePresence>
        {phoneShown && (
          <motion.div
            key="phone"
            className="pointer-events-none absolute inset-0"
            initial={{ opacity: 0, y: "20rem" }}
            animate={{ opacity: 1, y: "0rem", x: "0rem" }}
            exit={{ opacity: 0, x: "20rem", transition: { duration: 0.6 } }}
            transition={{ type: "spring", stiffness: 70, damping: 18, delay: 0.3 }}
          >
            <motion.div
              className="absolute top-[9rem] left-[9rem] w-[36rem]"
              style={{ transformOrigin: "0 0" }}
              initial={spot}
              animate={spot}
              transition={{ type: "spring", stiffness: 48, damping: 16, mass: 1.1 }}
              data-testid="merchant-phone"
              data-spot={pinZoom ? "pin" : spot === SPOT.left ? "left" : "side"}
              data-zoom-root
            >
              {/* one phone throughout: the checkout is laid out underneath from the
                  start, and the merchant app fades off it when the demo opens */}
              <PhoneMirror
                phone={phoneState}
                paidAt={local.paidAt}
                paidMethod={local.method}
                focus={step === "live" ? mirrorFocus(phoneState, activeStep(phoneState, local)) : 0}
                zoom={pinZoom ? PIN_ZOOM : undefined}
                cover={
                  step === "live" ? null : (
                    <MobileLogin
                      label={step === "outro" || step === "tap" ? merchantOutro.checkout : merchantIntro.login}
                      pressed={step === "tap"}
                    />
                  )
                }
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* the cursor, out of the MacBook: rests on it, then glides to Open checkout and clicks */}
      <AnimatePresence>
        {(step === "outro" || step === "tap") && (
          <motion.div
            key="phone-cursor"
            className="pointer-events-none absolute z-30"
            style={{ left: 0, top: 0 }}
            initial={{ x: `${CURSOR_REST.x}rem`, y: `${CURSOR_REST.y}rem`, opacity: 0 }}
            animate={
              step === "tap"
                ? { x: `${TAP_BUTTON.x - 0.3}rem`, y: `${tapY - 0.2}rem`, opacity: 1, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } }
                : { x: `${CURSOR_REST.x}rem`, y: `${CURSOR_REST.y}rem`, opacity: 1, transition: { duration: 0.4, delay: 1.2 } }
            }
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            data-testid="phone-cursor"
          >
            <Cursor click={step === "tap"} clickDelay={1} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* zoomed: the right side darkens so the feature text reads cleanly; eased (S-curve) stops, so there is no visible edge */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute top-[-100vh] bottom-[-100vh] right-[-100vw] bg-[linear-gradient(to_right,rgba(0,28,60,0)_0rem,rgba(0,28,60,0.016)_3.17rem,rgba(0,28,60,0.064)_6.33rem,rgba(0,28,60,0.141)_9.50rem,rgba(0,28,60,0.240)_12.67rem,rgba(0,28,60,0.356)_15.83rem,rgba(0,28,60,0.480)_19.00rem,rgba(0,28,60,0.604)_22.17rem,rgba(0,28,60,0.720)_25.33rem,rgba(0,28,60,0.819)_28.50rem,rgba(0,28,60,0.896)_31.67rem,rgba(0,28,60,0.944)_34.83rem,rgba(0,28,60,0.960)_38.00rem,rgba(0,28,60,0.97)_60rem)]"
        style={{ left: `${SHADE_LEFT}rem` }}
        initial={false}
        animate={{ opacity: zoomed ? 1 : 0 }}
        transition={{ duration: 0.8 }}
      />
    </div>
  );
}

function DesktopLogin({ pressed }: { pressed: boolean }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-[2.6rem] bg-ui-canvas">
      <Logo variant="horizontal" tone="dark" className="text-[3.4rem]" />
      <motion.div
        data-login
        className="w-[17rem] text-[1.2rem]"
        animate={{ scale: pressed ? [1, 1, 0.95, 1] : 1 }}
        transition={{ duration: 1.3, times: [0, 0.85, 0.92, 1] }}
      >
        <PrimaryButton tabIndex={-1}>{merchantIntro.login}</PrimaryButton>
      </motion.div>
    </div>
  );
}

function MobileLogin({ label, pressed }: { label: string; pressed: boolean }) {
  return (
    <div className="flex h-full flex-col items-center justify-between px-7 pt-[260px] pb-[70px]">
      <Logo variant="vertical" tone="dark" className="text-[120px]" />
      <motion.div
        className="w-full text-[18px]"
        animate={{ scale: pressed ? [1, 1, 0.94, 1] : 1 }}
        transition={{ duration: 1.3, times: [0, 0.77, 0.85, 1] }}
      >
        <PrimaryButton tabIndex={-1}>{label}</PrimaryButton>
      </motion.div>
    </div>
  );
}

/** A pointer; `click` plays a press and a ripple after `clickDelay` seconds. */
function Cursor({ click, clickDelay }: { click: boolean; clickDelay: number }) {
  return (
    <>
      <motion.span
        className="absolute top-0 left-0 block size-[3rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-aqua/40"
        initial={{ scale: 0, opacity: 0 }}
        animate={click ? { scale: [0, 1.6], opacity: [0.8, 0] } : { scale: 0, opacity: 0 }}
        transition={{ duration: 0.6, delay: click ? clickDelay : 0 }}
      />
      <motion.svg
        viewBox="0 0 24 24"
        className="relative block size-[2.6rem] drop-shadow-[0_0.3rem_0.5rem_rgba(0,0,0,0.45)]"
        animate={{ scale: click ? [1, 0.82, 1] : 1 }}
        transition={{ duration: 0.3, delay: click ? clickDelay : 0 }}
        style={{ transformOrigin: "10% 10%" }}
      >
        <path d="M3 2 L3 19.5 L8 15 L11.2 22 L14.4 20.6 L11.3 13.8 L18 13.6 Z" className="fill-white stroke-ui-ink" strokeWidth="1.4" strokeLinejoin="round" />
      </motion.svg>
    </>
  );
}

/** The mirror follows the action: number + Pay sit low. Success stays at the top, so it is not cropped. */
function mirrorFocus(phone: PhoneMirrorState, active: number) {
  if (phone.view === "checkout") return active === 3 || active === 4 ? 1 : 0;
  // PIN: the phone runs past the stage's bottom edge, so once typing starts,
  // glide down to keep the keypad and Confirm in view.
  if (phone.view === "pin") return (phone.pin ?? 0) > 0 ? 1 : 0;
  return 0;
}
