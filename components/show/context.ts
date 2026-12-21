"use client";

import { createContext, useContext } from "react";
import type { LinkStatus } from "@/lib/show/useServerLink";
import type { LocalPhase, PhoneMirror } from "@/lib/show/types";

export interface Local {
  slide: number;
  phase: LocalPhase;
  paidAt: number | null;
  /** payment method id from checkout (see content/product.ts) */
  method: string | null;
  /** true when APPROVED was restored on page load: no confetti, no replay */
  quiet: boolean;
  /** bumps each time processing starts — restarts the wavefront */
  waveKey: number;
  dir: 1 | -1;
  /** the slide we arrived from (lets a slide play a hand-off from its neighbour) */
  from: number;
  /** on the live demo: "next" skipped the pairing QR, so a stand-in phone shows the checkout */
  scanned: boolean;
}

export interface Prefs {
  hideUrl: boolean;
}

export type ShowMode = "deck" | "ceremony";

export interface ShowContextValue {
  local: Local;
  prefs: Prefs;
  link: LinkStatus;
  mode: ShowMode;
  phoneUrls: string[];
  /** the phone that scanned the pairing QR (server state), null if none */
  phone: PhoneMirror | null;
}

export const ShowContext = createContext<ShowContextValue | null>(null);

export function useShow() {
  const v = useContext(ShowContext);
  if (!v) throw new Error("useShow outside ShowProvider");
  return v;
}
