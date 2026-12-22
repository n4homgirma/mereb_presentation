"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { payment, PIN_LENGTH } from "@/content/product";
import { ceremonyTiming } from "@/lib/brand";
import { PHONE_ORIGIN, type ConfigResponse, type ControlAction, type PhoneTab, type PhoneView } from "@/lib/show/types";
import { PhoneFlow } from "@/components/product/PhoneFlow";
import { SLIDES, nextSectionStart, sectionName } from "@/components/slides";
import { SlidePreview } from "@/components/remote/SlidePreview";
import { useServerLink } from "@/lib/show/useServerLink";

/**
 * The phone. Top: what is on the big screen now, or, on the live demo, the
 * real Mereb Pay checkout — the CEO picks a method and presses Pay, then
 * confirms with a PIN. After paying it shows what a real customer sees.
 * Bottom: a slim dark presenter strip (slides, skip, reset).
 *
 * On the live demo this phone pairs itself (no QR to scan; /remote?pair=1
 * still pairs too): the big screen then mirrors it, and no other phone may
 * drive the show until the laptop presses R.
 *
 * Ceremonial simulation: Pay only tells the big screen to run the finale.
 * The phone number is mirrored on the big screen; the PIN never leaves the
 * phone (only how many of its digits were typed).
 */

type Conn = "checking" | "online" | "offline";
type View = PhoneView;
type ShowState = ConfigResponse["state"];

/** fallback only: the live channel (/api/events) delivers changes instantly */
const POLL_MS = 3000;
const HOLD_TO_RESET_MS = 900;
const TAKEN = "Another phone is already paired. On the laptop, press R to free it, then scan again.";

function phoneIdOf(): string {
  try {
    let id = localStorage.getItem("mereb:phoneId");
    if (!id) {
      id = `phone-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
      localStorage.setItem("mereb:phoneId", id);
    }
    return id;
  } catch {
    return `phone-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export default function RemotePage() {
  const [conn, setConn] = useState<Conn>("checking");
  const [show, setShow] = useState<ShowState | null>(null);
  const [view, setView] = useState<View>("checkout");
  const [method, setMethod] = useState<string>(payment.defaultMethod);
  const [picked, setPicked] = useState(false);
  const [tab, setTab] = useState<PhoneTab>("wallets");
  const [phoneNo, setPhoneNo] = useState("");
  const [pin, setPin] = useState("");
  const [scroll, setScroll] = useState(0);
  const phoneId = useRef("");
  /** bootId of the server we paired with (sessionStorage), to re-pair after a restart */
  const pairedBoot = useRef<string | null>(null);
  const [cooling, setCooling] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [, setWakeLock] = useState<"on" | "unsupported" | "off">("off");
  const noticeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pending = useRef(false);

  /** Take a server state unless it is older than the one we have. */
  const accept = useCallback((s: ShowState) => {
    setShow((cur) => (!cur || s.bootId !== cur.bootId || s.rev >= cur.rev ? s : cur));
  }, []);

  // Same live channel the big screen listens on: every slide change, arm,
  // pay or reset (keyboard or phone) reaches this phone at once.
  const link = useServerLink((b) => accept(b.state));
  useEffect(() => {
    if (link === "live") setConn("online");
  }, [link]);

  const flash = useCallback((msg: string) => {
    setNotice(msg);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 4000);
  }, []);

  // ── connection: poll /api/config ──────────────────────────────────────
  useEffect(() => {
    let alive = true;
    const poll = async () => {
      try {
        const r = await fetch("/api/config", { cache: "no-store", signal: AbortSignal.timeout(1800) });
        if (!r.ok) throw new Error(String(r.status));
        const body = (await r.json()) as ConfigResponse;
        if (!alive) return;
        setConn("online");
        accept(body.state);
      } catch {
        if (alive) setConn("offline");
      }
    };
    void poll();
    const id = setInterval(poll, POLL_MS);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [accept]);

  /** Back to a fresh checkout page, as if just scanned. */
  const startOver = useCallback(() => {
    setView("checkout");
    setTab("wallets");
    setMethod(payment.defaultMethod);
    setPicked(false);
    setPhoneNo("");
    setPin("");
    setScroll(0);
    window.scrollTo({ top: 0 });
  }, []);

  // ── follow the show: paid elsewhere (keyboard) → success; reset (R, hold,
  // or going back from a finished payment) → a fresh checkout page
  useEffect(() => {
    if (!show || pending.current) return;
    if (show.phase === "paid" && (view === "checkout" || view === "pin")) {
      const age = Date.now() - (show.paidAt ?? 0);
      setView(age < ceremonyTiming.processingMs ? "processing" : "success");
    } else if (show.phase !== "paid" && view !== "checkout" && view !== "pin") {
      startOver();
    }
  }, [show, view, startOver]);

  // processing → success, timed with the big screen
  useEffect(() => {
    if (view !== "processing") return;
    const age = Date.now() - (show?.paidAt ?? Date.now());
    const t = setTimeout(() => setView("success"), Math.max(400, ceremonyTiming.processingMs + 250 - age));
    return () => clearTimeout(t);
  }, [view, show?.paidAt]);

  // ── keep the phone awake (needs a secure context on most browsers) ───
  useEffect(() => {
    let sentinel: WakeLockSentinel | null = null;
    const request = async () => {
      if (!("wakeLock" in navigator)) {
        setWakeLock("unsupported");
        return;
      }
      try {
        sentinel = await navigator.wakeLock.request("screen");
        setWakeLock("on");
        sentinel.addEventListener("release", () => setWakeLock("off"));
      } catch {
        setWakeLock("unsupported");
      }
    };
    void request();
    const onVis = () => document.visibilityState === "visible" && void request();
    const onTouch = () => !sentinel && void request();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pointerdown", onTouch);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointerdown", onTouch);
      void sentinel?.release().catch(() => {});
    };
  }, []);

  const send = useCallback(
    async (action: ControlAction, extra: Record<string, unknown> = {}) => {
      try {
        const r = await fetch("/api/control", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, origin: PHONE_ORIGIN, phoneId: phoneId.current, ...extra }),
          signal: AbortSignal.timeout(2500),
        });
        const body = (await r.json().catch(() => ({}))) as { state?: ShowState; error?: string; refused?: boolean };
        if (body.state) accept(body.state);
        setConn("online");
        if (body.refused) {
          if (body.error === "taken") flash(TAKEN);
          return false;
        }
        if (!r.ok) throw new Error(String(r.status));
        return true;
      } catch {
        setConn("offline");
        if (action !== "mirror") flash("Not connected. Use the laptop keyboard: End, then Space, fires the finale.");
        return false;
      }
    },
    [flash, accept],
  );

  // ── pairing: /remote?pair=1 is what the QR on the big screen opens ────
  const pair = useCallback(async () => {
    const ok = await send("pair");
    if (ok) {
      const boot = (await fetch("/api/config", { cache: "no-store" }).then((r) => r.json()).catch(() => null)) as ConfigResponse | null;
      pairedBoot.current = boot?.state.bootId ?? null;
      try {
        if (pairedBoot.current) sessionStorage.setItem("mereb:pairedBoot", pairedBoot.current);
      } catch {}
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(20);
      flash("Paired. The big screen now shows this phone.");
    }
  }, [send, flash]);

  useEffect(() => {
    phoneId.current = phoneIdOf();
    try {
      pairedBoot.current = sessionStorage.getItem("mereb:pairedBoot");
    } catch {}
    const url = new URL(window.location.href);
    if (url.searchParams.has("pair")) {
      url.searchParams.delete("pair");
      window.history.replaceState(null, "", url.pathname + url.search);
      void pair();
    }
  }, [pair]);

  const paired = !!show?.phone && show.phone.id === phoneId.current;

  // The server restarted (new bootId, nobody paired): take our place back.
  // A laptop R keeps the same bootId, so it stays unpaired.
  useEffect(() => {
    if (!show || show.phone || !pairedBoot.current || pairedBoot.current === show.bootId) return;
    void pair();
  }, [show, pair]);

  // No QR to scan: on the live demo, this phone pairs itself (if no other
  // phone has), so the big screen mirrors it.
  const demoNow = !!show && show.slide === show.demoIndex;
  const nobodyPaired = !!show && !show.phone;
  useEffect(() => {
    if (demoNow && nobodyPaired && conn === "online") void pair();
  }, [demoNow, nobodyPaired, conn, pair]);

  // ── mirror: tell the big screen what this phone shows ─────────────────
  const digits = phoneNo.replace(/\D/g, "").length;
  useEffect(() => {
    if (!paired) return;
    const t = setTimeout(() => void send("mirror", { mirror: { view, tab, method, picked, digits, number: phoneNo, pin: pin.length, scroll } }), 60);
    return () => clearTimeout(t);
  }, [paired, view, tab, method, picked, digits, phoneNo, pin.length, scroll, send]);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setScroll(max > 0 ? Math.round((window.scrollY / max) * 100) / 100 : 0);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Pay opens the PIN screen; Pay there fires the payment.
  const openPin = () => {
    navigator.vibrate?.(12);
    setPin("");
    setView("pin");
    window.scrollTo({ top: 0 });
  };
  const pinKey = (k: string) => {
    navigator.vibrate?.(8);
    setPin((cur) => (k === "del" ? cur.slice(0, -1) : cur.length < PIN_LENGTH ? cur + k : cur));
  };

  const pay = async () => {
    if (cooling || pin.length < PIN_LENGTH) return;
    setCooling(true); // a nervous double-tap must not re-fire
    pending.current = true;
    navigator.vibrate?.([30, 40, 60]);
    setTimeout(() => setCooling(false), ceremonyTiming.payCooldownMs);
    setView("processing");
    const ok = await send("pay", { method });
    pending.current = false;
    if (!ok) setView("pin");
  };

  const nav = (action: "prev" | "next") => {
    navigator.vibrate?.(12);
    void send(action);
  };

  // Reset is held, not tapped, so it can't be hit by accident mid-ceremony.
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [holding, setHolding] = useState(false);
  const startHold = () => {
    setHolding(true);
    holdTimer.current = setTimeout(async () => {
      setHolding(false);
      navigator.vibrate?.(40);
      if (await send("reset")) {
        startOver();
        flash("Show reset to the first slide.");
      }
    }, HOLD_TO_RESET_MS);
  };
  const endHold = () => {
    setHolding(false);
    clearTimeout(holdTimer.current);
  };

  // Skip: on to the first slide of the next section. From the live demo
  // that is the finale, which always opens on "Mereb Pay is now live".
  const skip = () => {
    navigator.vibrate?.(12);
    if (!show) return;
    if (show.slide === show.ceremonyIndex && show.phase !== "paid") void send("complete");
    else void send("goto", { index: nextSectionStart(show.slide) });
  };

  // Done on the receipt: the big screen moves on to the finale.
  const done = () => {
    navigator.vibrate?.(20);
    if (show) void send("goto", { index: show.ceremonyIndex });
  };

  const chooseMethod = (id: string) => {
    setMethod(id);
    setPicked(true);
  };
  const chooseView = (v: View) => {
    setView(v);
    window.scrollTo({ top: 0 });
  };

  const paidAt = show?.phase === "paid" ? show.paidAt : null;
  const paidMethod = show?.phase === "paid" ? show.method : method;

  // The checkout is the customer's phone: it shows on the live demo, and while
  // a payment is under way. Every other slide shows what is on the big screen.
  const showCheckout = demoNow || view === "pin" || view === "processing";
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [showCheckout]);

  return (
    <div
      className={`flex min-h-[100dvh] touch-manipulation flex-col select-none ${showCheckout ? "bg-ui-canvas text-ui-ink" : "bg-deep text-cloud"}`}
      data-testid="remote"
      data-mode={showCheckout ? "checkout" : "slide"}
    >
      <main className="mx-auto w-full max-w-[480px] flex-1 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-4 text-[15px]">
        {!showCheckout ? (
          <NowShowing show={show} />
        ) : (
        <PhoneFlow
          view={view}
          tab={tab}
          method={method}
          phone={phoneNo}
          pin={pin.length}
          paidAt={paidAt}
          paidMethod={paidMethod}
          disabled={cooling}
          onTab={setTab}
          onMethod={chooseMethod}
          onPhone={setPhoneNo}
          onPay={openPin}
          onPinKey={pinKey}
          onConfirm={pay}
          onView={chooseView}
          onDone={done}
        />
        )}
      </main>

      {/* presenter strip: visually separate from the checkout */}
      <footer className="sticky bottom-0 bg-deep px-3 pt-2.5 pb-[max(0.6rem,env(safe-area-inset-bottom))] text-cloud">
        <div className="mx-auto max-w-[480px]">
          {notice && (
            <p className="mb-2 text-[13px] leading-snug text-cloud/85" role="status">
              {notice}
            </p>
          )}
          {/* where the show is, and this phone's link to it */}
          <p className="mb-2 flex items-center gap-2 text-[12px] text-cloud/75" data-testid="remote-slide" data-slide={show?.slide ?? -1}>
            <span className="min-w-0 flex-1 truncate">
              {!showCheckout ? null : show ? (
                <>
                  <span className="tabular text-cloud/50">
                    {show.slide + 1}/{show.count}
                  </span>{" "}
                  · {SLIDES[show.slide]?.label ?? "—"}
                </>
              ) : (
                "Connecting…"
              )}
            </span>
            <span
              className="flex shrink-0 items-center gap-1.5 text-[10px] tracking-[0.08em] text-cloud/55 uppercase"
              data-testid="remote-status"
              data-status={conn}
              data-paired={paired ? "yes" : "no"}
            >
              <span
                className={`inline-block size-1.5 rounded-full ${
                  conn === "online" ? "bg-aqua" : conn === "checking" ? "bg-cloud/40" : "border border-cloud/70"
                }`}
              />
              {conn === "online" ? (paired ? "Paired" : "Live") : conn === "checking" ? "…" : "Offline"}
            </span>
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => nav("prev")}
              className="h-10 flex-1 rounded-xl border border-cloud/20 text-[19px] active:bg-cloud/10"
              aria-label="Previous slide"
              data-testid="prev"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => nav("next")}
              className="h-10 flex-1 rounded-xl border border-cloud/20 text-[19px] active:bg-cloud/10"
              aria-label="Next slide"
              data-testid="next"
            >
              →
            </button>
            <button
              type="button"
              onClick={skip}
              className="h-10 rounded-xl bg-ui-button px-3.5 text-[12px] font-semibold tracking-[0.08em] uppercase active:opacity-80"
              aria-label="Skip to the next section"
              data-testid="skip"
            >
              Skip
            </button>
            <button
              type="button"
              onPointerDown={startHold}
              onPointerUp={endHold}
              onPointerLeave={endHold}
              onPointerCancel={endHold}
              onContextMenu={(e) => e.preventDefault()}
              className="relative h-10 overflow-hidden rounded-xl bg-ui-danger px-3.5 text-[12px] font-semibold tracking-[0.08em] uppercase"
              aria-label="Reset (hold)"
              data-testid="reset"
            >
              {/* held: the button fills from the left, then resets */}
              <span
                className="absolute inset-y-0 left-0 bg-black/30 ease-linear"
                style={{ width: holding ? "100%" : "0%", transition: `width ${holding ? HOLD_TO_RESET_MS : 150}ms` }}
              />
              <span className="relative">Reset</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

/** Not on the demo: what the big screen is showing, and what comes next. */
function NowShowing({ show }: { show: ShowState | null }) {
  if (!show) {
    return (
      <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-3 text-cloud/70" data-testid="now-showing">
        <span className="spin inline-block size-8 rounded-full border-2 border-cloud/20 border-t-aqua" />
        Connecting to the show…
      </div>
    );
  }
  const def = SLIDES[show.slide];
  const next = SLIDES[show.slide + 1];
  const nextIsDemo = show.slide + 1 === show.demoIndex;
  return (
    <section className="pt-2" data-testid="now-showing" data-slide={show.slide}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold tracking-[0.28em] text-aqua uppercase">On screen now</p>
        <p className="truncate text-[12px] text-cloud/60">{sectionName(show.slide)}</p>
      </div>
      <div className="mt-3">
        <SlidePreview show={show} />
      </div>
      <div className="mt-5 flex items-baseline gap-3">
        <span className="tabular text-[44px] leading-none font-extrabold tracking-[-0.02em]">{show.slide + 1}</span>
        <span className="tabular text-[17px] text-cloud/50">of {show.count}</span>
      </div>
      <h1 className="mt-2 text-[24px] leading-[1.2] font-bold tracking-[-0.01em]" data-testid="now-title">
        {def?.label ?? "—"}
      </h1>
      {next && (
        <p className="mt-5 rounded-xl border border-cloud/12 bg-anchor/40 px-4 py-3 text-[14px] leading-snug text-cloud/75" data-testid="up-next">
          <span className="mr-2 text-[11px] font-semibold tracking-[0.2em] text-cloud/50 uppercase">Up next</span>
          <span className="tabular text-cloud/50">{show.slide + 2}</span> · {next.label}
          {nextIsDemo && <span className="mt-1 block text-[13px] text-aqua">The checkout opens on this phone.</span>}
        </p>
      )}
    </section>
  );
}
