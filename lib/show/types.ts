/** What the screen displays. processing → approved is timed in ShowProvider. */
export type LocalPhase = "standby" | "processing" | "approved";

export type PhoneView = "checkout" | "pin" | "processing" | "success" | "receipt";
export type PhoneTab = "wallets" | "banks";

/** What the iPhone drawn on the live demo shows (see demoPhone). */
export interface PhoneMirror {
  view: PhoneView;
  tab: PhoneTab;
  method: string;
  /** has a method been picked yet */
  picked: boolean;
  digits: number;
  /** the phone number as typed (digits and spaces) */
  number: string;
  /** how many PIN digits are typed */
  pin: number;
  /** 0..1, how far down the phone has scrolled */
  scroll: number;
}
