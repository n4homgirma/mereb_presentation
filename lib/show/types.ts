/** What the server remembers. `paid` covers both processing and approved on screen. */
export type ServerPhase = "standby" | "armed" | "paid";

/** What a screen displays. processing → approved is timed locally on each screen. */
export type LocalPhase = "standby" | "armed" | "processing" | "approved";

export type PhoneView = "checkout" | "pin" | "processing" | "success" | "receipt";
export type PhoneTab = "wallets" | "banks";

/**
 * The paired phone: the one that scanned the QR on the "live phone" slide.
 * The big screen mirrors this, phone number included. Only the PIN stays on
 * the phone: the screen gets how many PIN digits are typed, never the digits.
 */
export interface PhoneMirror {
  id: string;
  pairedAt: number;
  /** bootId of the server it paired with — a phone re-pairs after a restart */
  bootId: string;
  view: PhoneView;
  tab: PhoneTab;
  method: string;
  /** has the presenter tapped a method yet */
  picked: boolean;
  digits: number;
  /** the phone number as typed (digits and spaces), shown on the big screen */
  number: string;
  /** how many PIN digits are typed (never the digits) */
  pin: number;
  /** 0..1, how far down the phone has scrolled */
  scroll: number;
}

export interface ShowState {
  slide: number;
  phase: ServerPhase;
  /** epoch ms of the PAY press, null until paid */
  paidAt: number | null;
  /** payment method chosen at checkout (e.g. "telebirr"), null until paid */
  method: string | null;
  /** increments on every change */
  rev: number;
  /** deck shape, reported by the big screen on connect */
  count: number;
  ceremonyIndex: number;
  /** the live demo slide, where Pay happens */
  demoIndex: number;
  /** random per server process — lets a screen tell a restart from a blip */
  bootId: string;
  /** the phone that scanned the pairing QR, null until one does */
  phone: PhoneMirror | null;
}

/** `complete`: on the finale's standby, go straight to "Mereb Pay is now live" (Skip on the phone). */
export const PUBLIC_ACTIONS = ["next", "prev", "goto", "pay", "reset", "complete"] as const;
export type PublicAction = (typeof PUBLIC_ACTIONS)[number];

/**
 * `sync` is internal: the big screen pushes its own state after a keyboard
 * press, so the server follows the laptop even when the laptop drove the show
 * while disconnected.
 */
export type ControlAction = PublicAction | "sync" | "pair" | "mirror" | "unpair";

/** Sent by phones; the screen and scripts send their own ids or none. */
export const PHONE_ORIGIN = "remote";

export interface SyncPayload {
  slide?: number;
  phase?: ServerPhase;
  paidAt?: number | null;
  method?: string | null;
  count?: number;
  ceremonyIndex?: number;
  demoIndex?: number;
}

export interface ControlBody {
  action: ControlAction;
  index?: number;
  /** with pay: the payment method picked on the phone */
  method?: string;
  origin?: string;
  state?: SyncPayload;
  /** stable per-phone id (localStorage) — pairing and the control lock use it */
  phoneId?: string;
  /** with mirror: what the paired phone is showing */
  mirror?: Partial<Pick<PhoneMirror, "view" | "tab" | "method" | "picked" | "digits" | "number" | "pin" | "scroll">>;
}

export interface Broadcast {
  state: ShowState;
  /** client id that caused the change, so a screen can ignore its own echo */
  origin: string | null;
}

export interface ConfigResponse {
  port: number;
  ips: string[];
  remoteUrls: string[];
  state: ShowState;
}
