"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { SLIDES, CEREMONY_INDEX, DEMO_INDEX } from "@/components/slides";
import { ceremonyTiming } from "@/lib/brand";
import { payment } from "@/content/product";
import { ShowContext, type Local, type ShowContextValue, type ShowMode } from "./context";
import type { LocalPhase } from "@/lib/show/types";
import { STEP, typedTarget } from "./demoPhone";
import { NetworkCanvas, type NetMode } from "./NetworkCanvas";
import { Confetti } from "./Confetti";

const LAST = SLIDES.length - 1;
const MEREB_INDEX = SLIDES.findIndex((s) => s.id === "mereb");
const clamp = (n: number) => Math.min(LAST, Math.max(0, n));
const isPaid = (p: LocalPhase) => p === "processing" || p === "approved";

/**
 * The deck's finale has no "awaiting" screen: arriving on it is always
 * "Mereb Pay is now live", whether or not the demo payment was made.
 */
function onFinale(s: Local): Local {
  if (s.slide !== CEREMONY_INDEX || s.phase === "approved") return s;
  if (s.phase === "processing") return { ...s, phase: "approved", quiet: false };
  return { ...s, phase: "approved", paidAt: Date.now(), method: payment.defaultMethod, quiet: false };
}

/** Where the show is, kept for this tab only, so a reload stays on the same slide. */
const storageKey = (mode: ShowMode) => `mereb:show:${mode}`;

function readSaved(mode: ShowMode): Pick<Local, "slide" | "step" | "phase" | "paidAt" | "method"> | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(storageKey(mode)) ?? "null");
    if (!s || !Number.isInteger(s.slide)) return null;
    const paid = isPaid(s.phase) && typeof s.paidAt === "number";
    return {
      slide: mode === "deck" ? clamp(s.slide) : 0,
      step: paid ? STEP.paid : Number.isInteger(s.step) ? Math.min(STEP.pin, Math.max(0, s.step)) : 0,
      phase: paid ? "approved" : "standby",
      paidAt: paid ? s.paidAt : null,
      method: paid && typeof s.method === "string" ? s.method : null,
    };
  } catch {
    return null;
  }
}

export function ShowProvider({ children }: { children: React.ReactNode }) {
  const mode: ShowMode = usePathname()?.startsWith("/ceremony") ? "ceremony" : "deck";

  const [local, setLocal] = useState<Local>({
    slide: 0,
    step: 0,
    typed: 0,
    phase: "standby",
    paidAt: null,
    method: null,
    quiet: false,
    waveKey: 0,
    dir: 1,
    from: 0,
  });
  const localRef = useRef(local);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const commit = useCallback((next: Local) => {
    localRef.current = next;
    setLocal(next);
    try {
      const { slide, step, phase, paidAt, method } = next;
      sessionStorage.setItem(storageKey(modeRef.current), JSON.stringify({ slide, step, phase, paidAt, method }));
    } catch {}
  }, []);

  /** Apply a change, unless it returns null. */
  const act = useCallback(
    (fn: (s: Local) => Local | null) => {
      const next = fn(localRef.current);
      if (next) commit(next);
    },
    [commit],
  );

  // Restore after mount (keeps SSR markup identical): the result shows, nothing replays.
  useEffect(() => {
    const saved = readSaved(modeRef.current);
    if (saved) commit({ ...localRef.current, ...saved, from: saved.slide, quiet: true });
  }, [commit]);

  // ── actions ────────────────────────────────────────────────────────────
  const actions = useMemo(() => {
    const goto = (i: number) =>
      act((s) => {
        if (modeRef.current !== "deck") return null;
        const slide = clamp(i);
        if (slide === s.slide) return null;
        const next: Local = { ...s, slide, from: s.slide, dir: slide > s.slide ? 1 : -1 };
        if (slide === DEMO_INDEX && s.slide === CEREMONY_INDEX) {
          // One back from the finale: the payment slide's last screen, no replay.
          Object.assign(next, { step: STEP.paid, quiet: true });
        } else if (slide < CEREMONY_INDEX) {
          // Anywhere before the finale, the payment starts over from its first screen.
          Object.assign(next, { step: 0, typed: 0, phase: "standby", paidAt: null, method: null, quiet: false });
        } else if (slide > s.slide) next.quiet = false;
        return onFinale(next);
      });
    const pay = () =>
      act((s) =>
        isPaid(s.phase)
          ? null
          : {
              ...s,
              slide: DEMO_INDEX,
              step: STEP.paid,
              phase: "processing",
              paidAt: Date.now(),
              method: payment.defaultMethod,
              quiet: false,
              waveKey: s.waveKey + 1,
              dir: 1,
            },
      );
    // Reset starts the whole show over, from the first slide.
    const reset = () =>
      act((s) => ({
        ...s,
        step: 0,
        typed: 0,
        phase: "standby",
        paidAt: null,
        method: null,
        quiet: false,
        ...(modeRef.current === "deck" && s.slide !== 0 ? { slide: 0, from: s.slide, dir: -1 as const } : {}),
      }));
    // On the finale's standby: straight to "Mereb Pay is now live", no demo payment.
    const complete = () =>
      act((s) =>
        modeRef.current !== "deck" || s.slide !== CEREMONY_INDEX || isPaid(s.phase)
          ? null
          : { ...s, phase: "approved", paidAt: Date.now(), method: payment.defaultMethod, quiet: false },
      );
    const next = () => {
      const s = localRef.current;
      if (s.slide === CEREMONY_INDEX && !isPaid(s.phase)) return complete();
      // The payment slide has its own screens: go through them first.
      if (modeRef.current === "deck" && s.slide === DEMO_INDEX && !isPaid(s.phase)) {
        if (s.step >= STEP.pin) return pay();
        return act((c) => ({ ...c, step: c.step + 1, typed: 0 }));
      }
      goto(s.slide + 1);
    };
    const prev = () => {
      const s = localRef.current;
      if (modeRef.current === "deck" && s.slide === DEMO_INDEX && s.step > 0)
        return act((c) => ({ ...c, step: c.step - 1, typed: 0, phase: "standby", paidAt: null, method: null, quiet: false }));
      goto(s.slide - 1);
    };
    return {
      next,
      prev,
      goto,
      pay,
      reset,
      complete,
      // Space is → in the deck; on /ceremony it brings up the finale.
      space: () => (modeRef.current === "ceremony" ? pay() : next()),
    };
  }, [act]);

  // ── processing → approved (timed locally) ─────────────────────────────
  useEffect(() => {
    if (local.phase !== "processing") return;
    const t = setTimeout(() => {
      const s = localRef.current;
      if (s.phase === "processing") commit({ ...s, phase: "approved" });
    }, ceremonyTiming.processingMs + 250);
    return () => clearTimeout(t);
  }, [local.phase, local.waveKey, commit]);

  // ── payment slide: the phone number and the PIN type themselves ───────
  useEffect(() => {
    if (mode !== "deck" || local.slide !== DEMO_INDEX || local.typed >= typedTarget(local.step)) return;
    const wait = local.typed === 0 ? 900 : local.step === STEP.pin ? 350 : 160;
    const t = setTimeout(() => commit({ ...localRef.current, typed: localRef.current.typed + 1 }), wait);
    return () => clearTimeout(t);
  }, [mode, local.slide, local.step, local.typed, commit]);

  // ── keyboard: the show runs from this alone ───────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      switch (e.key) {
        case "ArrowRight":
        case "ArrowDown":
        case "PageDown":
          actions.next();
          break;
        case "ArrowLeft":
        case "ArrowUp":
        case "PageUp":
          actions.prev();
          break;
        case " ":
        case "Spacebar":
          if (!e.repeat) actions.space();
          break;
        case "Home":
          actions.goto(0);
          break;
        case "End":
          // End = the payment slide.
          actions.goto(DEMO_INDEX);
          break;
        case "r":
        case "R":
          actions.reset();
          break;
        case "f":
        case "F":
          if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
          else void document.documentElement.requestFullscreen?.().catch(() => {});
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [actions]);

  // ── network intensity follows the ceremony ────────────────────────────
  const onCeremony = mode === "ceremony" || local.slide === CEREMONY_INDEX;
  const onDemo = mode === "deck" && local.slide === DEMO_INDEX;
  // "We are MEREB": the wavefront sweeps across as the letters ignite, each time the slide opens.
  const onMereb = mode === "deck" && local.slide === MEREB_INDEX;
  const [merebWave, setMerebWave] = useState(0);
  useEffect(() => {
    if (onMereb) setMerebWave((k) => k + 1);
  }, [onMereb]);
  const netMode: NetMode = onMereb
    ? "wave"
    : !(onCeremony || onDemo)
    ? "calm"
    : local.phase === "processing"
      ? "wave"
      : local.phase === "approved"
        ? "glow"
        : "calm";

  const value = useMemo<ShowContextValue>(() => ({ local, mode }), [local, mode]);

  // Confetti when the payment is approved on the demo slide, and once more
  // when the finale ("Mereb Pay is now live") comes up.
  const celebrate = (onCeremony || onDemo) && local.phase === "approved" && !local.quiet;
  const fireConfetti = celebrate ? (local.paidAt ?? 0) + (onCeremony ? 1 : 0) : 0;

  return (
    <ShowContext.Provider value={value}>
      <MotionConfig reducedMotion="user">
        <NetworkCanvas mode={netMode} waveKey={onMereb ? 1_000_000 + merebWave : local.phase === "processing" ? local.waveKey : 0} />
        <div className="stage-root">{children}</div>
        <Confetti fireKey={fireConfetti} />
      </MotionConfig>
    </ShowContext.Provider>
  );
}
