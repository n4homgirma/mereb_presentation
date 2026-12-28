"use client";

import { createContext, useContext } from "react";
import type { LocalPhase } from "@/lib/show/types";

export interface Local {
  slide: number;
  phase: LocalPhase;
  paidAt: number | null;
  /** which screen of the payment slide is showing (STEP in demoPhone.ts) */
  step: number;
  /** digits typed so far on that screen (phone number or PIN) */
  typed: number;
  /** payment method id from checkout (see content/product.ts) */
  method: string | null;
  /** true when APPROVED was restored on page load: no confetti, no replay */
  quiet: boolean;
  /** bumps each time processing starts — restarts the wavefront */
  waveKey: number;
  dir: 1 | -1;
  /** the slide we arrived from (lets a slide play a hand-off from its neighbour) */
  from: number;
}

export type ShowMode = "deck" | "ceremony";

export interface ShowContextValue {
  local: Local;
  mode: ShowMode;
}

export const ShowContext = createContext<ShowContextValue | null>(null);

export function useShow() {
  const v = useContext(ShowContext);
  if (!v) throw new Error("useShow outside ShowProvider");
  return v;
}
