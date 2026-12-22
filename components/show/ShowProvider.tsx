"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { SLIDES, CEREMONY_INDEX, DEMO_INDEX } from "@/components/slides";
import { ceremonyTiming } from "@/lib/brand";
import { payment } from "@/content/product";
import { useServerLink } from "@/lib/show/useServerLink";
import { ShowContext, type Local, type Prefs, type ShowContextValue, type ShowMode } from "./context";
import type { Broadcast, LocalPhase, PhoneMirror, ServerPhase, ShowState, SyncPayload } from "@/lib/show/types";
import { NetworkCanvas, type NetMode } from "./NetworkCanvas";
import { Confetti } from "./Confetti";
import { Hud } from "./Hud";

const LAST = SLIDES.length - 1;
const MEREB_INDEX = SLIDES.findIndex((s) => s.id === "mereb");
const clamp = (n: number) => Math.min(LAST, Math.max(0, n));
const isPaid = (p: LocalPhase) => p === "processing" || p === "approved";
const toServer = (p: LocalPhase): ServerPhase => (isPaid(p) ? "paid" : p);

/**
 * The deck's finale has no "awaiting" screen: arriving on it is always
 * "Mereb Pay is now live", whether or not the demo payment was made.
 */
function onFinale(s: Local): Local {
  if (s.slide !== CEREMONY_INDEX || s.phase === "approved") return s;
  if (s.phase === "processing") return { ...s, phase: "approved", quiet: false };
  return { ...s, phase: "approved", paidAt: Date.now(), method: payment.defaultMethod, quiet: false };
}

/**
 * `?follow` in the address makes this screen a follower: one of the extra PCs
 * that only mirror the show. It never pushes its state to the server and its
 * keyboard does not move the show (F for fullscreen still works), so a stray
 * key, a reconnect or a server restart on one PC can't move the other screens.
 * The laptop without `?follow` stays the master.
 */
function readFollower(): boolean {
  try {
    const q = new URLSearchParams(window.location.search).get("follow");
    return q !== null && q !== "0" && q !== "false";
  } catch {
    return false;
  }
}

function newClientId() {
  return `screen-${Math.random().toString(36).slice(2, 10)}`;
}

export function ShowProvider({
  children,
  phoneUrls,
}: {
  children: React.ReactNode;
  phoneUrls: string[];
}) {
  const mode: ShowMode = usePathname()?.startsWith("/ceremony") ? "ceremony" : "deck";

  const [local, setLocal] = useState<Local>({
    slide: 0,
    phase: "standby",
    paidAt: null,
    method: null,
    quiet: false,
    waveKey: 0,
    dir: 1,
    from: 0,
  });
  const [prefs, setPrefs] = useState<Prefs>({ hideUrl: false });
  const [phone, setPhone] = useState<PhoneMirror | null>(null);
  const [follower, setFollower] = useState(false);
  /** read once, before the first server message (see readFollower) */
  const followerRef = useRef<boolean | null>(null);
  const isFollower = () => (followerRef.current ??= readFollower());

  const localRef = useRef(local);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const clientId = useRef<string>("");
  const bootId = useRef<string | null>(null);
  /** set when a keyboard change could not reach the server */
  const dirty = useRef(false);

  // ── commit + push ──────────────────────────────────────────────────────
  const commit = useCallback((next: Local) => {
    localRef.current = next;
    setLocal(next);
  }, []);

  const pushSync = useCallback(async (s: Local) => {
    const shape: SyncPayload = { count: SLIDES.length, ceremonyIndex: CEREMONY_INDEX, demoIndex: DEMO_INDEX };
    // A follower only tells the server the deck's shape (so the phone can reach
    // every slide even before the master is open), never the slide or payment.
    const state: SyncPayload = isFollower() ? shape : {
      phase: toServer(s.phase),
      paidAt: isPaid(s.phase) ? s.paidAt : null,
      method: isPaid(s.phase) ? s.method : null,
      ...shape,
    };
    if (modeRef.current === "deck" && !isFollower()) state.slide = s.slide;
    try {
      const r = await fetch("/api/control", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync", origin: clientId.current, state }),
        signal: AbortSignal.timeout(2500),
        keepalive: true,
      });
      dirty.current = !r.ok;
    } catch {
      dirty.current = true; // server unreachable: the keyboard keeps working regardless
    }
  }, []);

  /** Local (keyboard) change: show it immediately, then tell the server. */
  const act = useCallback(
    (fn: (s: Local) => Local | null) => {
      const next = fn(localRef.current);
      if (!next) return;
      commit(next);
      void pushSync(next);
    },
    [commit, pushSync],
  );

  // ── actions ────────────────────────────────────────────────────────────
  const actions = useMemo(() => {
    const goto = (i: number) =>
      act((s) => {
        if (modeRef.current !== "deck") return null;
        const slide = clamp(i);
        if (slide === s.slide) return null;
        const next: Local = { ...s, slide, from: s.slide, dir: slide > s.slide ? 1 : -1 };
        // Going back from a finished payment to the demo or earlier starts the
        // payment over: the phone returns to its checkout page.
        if (slide < s.slide && slide < CEREMONY_INDEX && isPaid(s.phase)) {
          Object.assign(next, { phase: "standby", paidAt: null, method: null, quiet: false });
        }
        return onFinale(next);
      });
    const pay = () =>
      act((s) =>
        isPaid(s.phase)
          ? null
          : {
              ...s,
              // Pay always happens on the live demo slide.
              slide: DEMO_INDEX,
              phase: "processing",
              paidAt: Date.now(),
              method: payment.defaultMethod,
              quiet: false,
              waveKey: s.waveKey + 1,
              dir: 1,
            },
      );
    const reset = () => {
      // Reset starts the whole show over, from the first slide.
      act((s) => ({
        ...s,
        phase: "standby",
        paidAt: null,
        method: null,
        quiet: false,
        ...(modeRef.current === "deck" && s.slide !== 0 ? { slide: 0, from: s.slide, dir: -1 as const } : {}),
      }));
      // R also frees the paired phone, so another phone can take over the demo.
      void fetch("/api/control", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unpair", origin: clientId.current }),
        signal: AbortSignal.timeout(2500),
      }).catch(() => {});
    };
    // On the finale's standby: straight to "Mereb Pay is now live", no demo payment.
    const complete = () =>
      act((s) =>
        modeRef.current !== "deck" || s.slide !== CEREMONY_INDEX || isPaid(s.phase)
          ? null
          : { ...s, phase: "approved", paidAt: Date.now(), method: payment.defaultMethod, quiet: false },
      );
    return {
      next: () => {
        const s = localRef.current;
        if (s.slide === CEREMONY_INDEX && !isPaid(s.phase)) return complete();
        goto(s.slide + 1);
      },
      prev: () => goto(localRef.current.slide - 1),
      goto,
      pay,
      reset,
      complete,
      space: () => {
        const s = localRef.current;
        if (modeRef.current === "deck" && s.slide === CEREMONY_INDEX && !isPaid(s.phase)) return complete();
        const onPayable = modeRef.current === "ceremony" || s.slide === DEMO_INDEX;
        // On the demo, Space pays; once paid it moves on (to the finale).
        if (onPayable && !isPaid(s.phase)) pay();
        else goto(s.slide + 1);
      },
    };
  }, [act]);

  // ── server → screen ────────────────────────────────────────────────────
  const adopt = useCallback(
    (s: ShowState, initial: boolean) => {
      const cur = localRef.current;
      const next: Local = { ...cur };
      if (modeRef.current === "deck") {
        next.slide = clamp(s.slide);
        if (next.slide !== cur.slide) {
          next.dir = next.slide > cur.slide ? 1 : -1;
          next.from = cur.slide;
        }
      }
      if (s.phase === "standby" || s.phase === "armed") {
        next.phase = s.phase;
        next.paidAt = null;
        next.method = null;
        next.quiet = false;
      } else if (!(isPaid(cur.phase) && cur.paidAt === s.paidAt)) {
        const age = Date.now() - (s.paidAt ?? 0);
        // Skipped to on the finale itself (no demo payment): straight to "now live".
        const onFinale = modeRef.current === "deck" && next.slide === CEREMONY_INDEX && !initial;
        if (onFinale) {
          Object.assign(next, { phase: "approved", paidAt: s.paidAt ?? Date.now(), method: s.method, quiet: false });
        } else if (initial && age > 8000) {
          // Page reloaded after the ceremony: show the result, don't replay it.
          Object.assign(next, { phase: "approved", paidAt: s.paidAt, method: s.method, quiet: true });
        } else {
          Object.assign(next, {
            phase: "processing",
            paidAt: s.paidAt ?? Date.now(),
            method: s.method,
            quiet: false,
            waveKey: cur.waveKey + 1,
          });
        }
      } else if (s.method !== cur.method) {
        next.method = s.method;
      }
      // Arriving on the finale while the demo payment is still processing: now live.
      if (modeRef.current === "deck" && next.slide === CEREMONY_INDEX && next.phase === "processing") {
        Object.assign(next, { phase: "approved", quiet: false });
      }
      const same =
        next.slide === cur.slide && next.phase === cur.phase && next.paidAt === cur.paidAt && next.quiet === cur.quiet && next.method === cur.method;
      if (!same) commit(next);
    },
    [commit],
  );

  const onServer = useCallback(
    (b: Broadcast) => {
      const s = b.state;
      const firstEver = bootId.current === null;
      const restarted = !firstEver && bootId.current !== s.bootId;
      bootId.current = s.bootId;
      setPhone((p) => (JSON.stringify(p) === JSON.stringify(s.phone ?? null) ? p : (s.phone ?? null)));

      if (b.origin && b.origin === clientId.current) return; // our own echo

      if (isFollower()) {
        // Followers mirror the server, including right after a restart.
        adopt(s, firstEver);
        if (firstEver || restarted) void pushSync(localRef.current);
        return;
      }
      if (firstEver) {
        adopt(s, true);
        // Tell the server this deck's shape (slide count, where the ceremony is).
        void pushSync(localRef.current);
        return;
      }
      if (restarted) {
        // Server came back empty. The laptop is the truth: push our state.
        // Stay "dirty" until that push lands, so a broadcast of the empty
        // state meanwhile (e.g. a follower reporting the deck shape) can't
        // pull this screen back to slide 1.
        dirty.current = true;
        void pushSync(localRef.current);
        return;
      }
      if (dirty.current) {
        // We drove the show by keyboard while cut off. Keep our state — unless
        // someone pressed PAY meanwhile; never swallow that.
        if (s.phase === "paid" && !isPaid(localRef.current.phase)) adopt(s, false);
        else void pushSync(localRef.current);
        return;
      }
      adopt(s, false);
    },
    [adopt, pushSync],
  );

  const link = useServerLink(onServer);

  // ── processing → approved (timed locally) ─────────────────────────────
  useEffect(() => {
    if (local.phase !== "processing") return;
    const t = setTimeout(() => {
      const s = localRef.current;
      if (s.phase === "processing") commit({ ...s, phase: "approved" });
    }, ceremonyTiming.processingMs + 250);
    return () => clearTimeout(t);
  }, [local.phase, local.waveKey, commit]);

  // ── prefs: restore after mount (keeps SSR markup identical) ───────────
  useEffect(() => {
    clientId.current = newClientId();
    setFollower(isFollower());
    try {
      setPrefs((p) => ({
        ...p,
        hideUrl: localStorage.getItem("mereb:hideUrl") === "1",
      }));
    } catch {}
  }, []);
  const setPref = useCallback((key: "hideUrl") => {
    setPrefs((p) => {
      const v = !p[key];
      try {
        localStorage.setItem(`mereb:${key}`, v ? "1" : "0");
      } catch {}
      return { ...p, [key]: v };
    });
  }, []);

  // ── keyboard: the show must run from this alone ───────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // A follower's keyboard and clicker only toggle fullscreen.
      if (isFollower() && e.key !== "f" && e.key !== "F") return;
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
          // End = the live demo, where Pay happens.
          actions.goto(DEMO_INDEX);
          break;
        case "r":
        case "R":
          actions.reset();
          break;
        case "h":
        case "H":
          setPref("hideUrl");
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
  }, [actions, setPref]);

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
    : local.phase === "armed"
      ? "armed"
      : local.phase === "processing"
        ? "wave"
        : local.phase === "approved"
          ? "glow"
          : "calm";

  const value = useMemo<ShowContextValue>(
    () => ({ local, prefs, link, mode, phoneUrls, phone, follower }),
    [local, prefs, link, mode, phoneUrls, phone, follower],
  );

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
        <Hud />
      </MotionConfig>
    </ShowContext.Provider>
  );
}
