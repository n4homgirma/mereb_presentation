/**
 * THE DECK — one array, in show order.
 * Reorder or delete a line here and the whole show follows
 * (keyboard, phone, progress bar). Keep "live-phone" (where Pay happens;
 * End jumps there) and "ceremony" (the finale) registered.
 *
 * `chrome: true` shows the small corner logo and progress bar.
 */
import type { ComponentType } from "react";
import { TitleSlide } from "./TitleSlide";
import { WhatIsSlide } from "./WhatIsSlide";
import { GettingStartedSlide } from "./GettingStartedSlide";
import { CustomerPaysSlide } from "./CustomerPaysSlide";
import { WaysToPaySlide } from "./WaysToPaySlide";
import { ConnectedSlide } from "./ConnectedSlide";
import { YourMoneySlide } from "./YourMoneySlide";
import { TrackAndHelpSlide } from "./TrackAndHelpSlide";
import { ClosingSlide } from "./ClosingSlide";
import { CeremonySlide } from "./CeremonySlide";
import { MerchantIntroSlide, MerchantOutroSlide, featureSlide } from "./MerchantSlides";
import { merchantFeatures } from "@/content/merchant";
import { LivePhoneSlide } from "./LivePhoneSlide";
import {
  AgendaSlide,
  AsksSlide,
  ChallengesSlide,
  DocumentsSlide,
  GatewaySlide,
  JourneyPart1Slide,
  JourneyPart2Slide,
  PartnersSlide,
  PilotSlide,
  StandTodaySlide,
  TeamReadySlide,
  ThankYouSlide,
  WhoWeAreSlide,
} from "./ReportSlides";
import { MerebSlide, PurposeSlide } from "./PurposeSlides";

export interface SlideDef {
  id: string;
  label: string;
  Component: ComponentType;
  /** corner logo + progress bar; "progress" = progress bar only */
  chrome: boolean | "progress";
  /** drawn on a persistent scene that stays mounted across neighbouring slides */
  scene?: "merchant";
  /** merchant section: which sidenav feature this slide spotlights */
  feature?: number;
  /** the section this slide belongs to: Skip on the phone jumps to the next one */
  section?: string;
}

const slug = (s: string) => s.toLowerCase().replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const SLIDES: SlideDef[] = [
  // Opening: the status report's title, then the agenda for the whole deck.
  { id: "title", section: "intro", label: "Mereb Pay: From Licence to Launch", Component: TitleSlide, chrome: false },
  { id: "agenda", section: "intro", label: "What I will cover today", Component: AgendaSlide, chrome: true },
  // How Mereb Pay works, for merchants.
  { id: "what-is", section: "about", label: "What is Mereb Pay?", Component: WhatIsSlide, chrome: true },
  { id: "getting-started", section: "about", label: "Getting started", Component: GettingStartedSlide, chrome: true },
  { id: "customer-pays", section: "about", label: "What happens when a customer pays", Component: CustomerPaysSlide, chrome: true },
  { id: "ways-to-pay", section: "about", label: "Three easy ways to pay", Component: WaysToPaySlide, chrome: true },
  { id: "connected", section: "about", label: "Connected services", Component: ConnectedSlide, chrome: true },
  { id: "your-money", section: "about", label: "Your money", Component: YourMoneySlide, chrome: true },
  { id: "track-and-help", section: "about", label: "Track sales and get help", Component: TrackAndHelpSlide, chrome: true },
  { id: "closing", section: "about", label: "Your whole business, in your pocket", Component: ClosingSlide, chrome: true },
  // The six-month status report (content/report.ts).
  { id: "stand-today", section: "report", label: "Where we stand today", Component: StandTodaySlide, chrome: true },
  { id: "gateway", section: "report", label: "What a payment gateway is", Component: GatewaySlide, chrome: true },
  { id: "who-we-are", section: "report", label: "Who Mereb Pay is", Component: WhoWeAreSlide, chrome: true },
  // Vision, mission and values (content/strategy.ts), then the MEREB showstopper:
  // full screen, and the network's wave sweeps across as the letters ignite.
  { id: "purpose", section: "report", label: "Vision, mission and values", Component: PurposeSlide, chrome: true },
  { id: "mereb", section: "report", label: "We are MEREB", Component: MerebSlide, chrome: false },
  { id: "journey-1", section: "report", label: "Our journey, part 1", Component: JourneyPart1Slide, chrome: true },
  { id: "journey-2", section: "report", label: "Our journey, part 2", Component: JourneyPart2Slide, chrome: true },
  { id: "documents", section: "report", label: "Documents, policies and manuals", Component: DocumentsSlide, chrome: true },
  { id: "partners", section: "report", label: "Technology and partners", Component: PartnersSlide, chrome: true },
  { id: "team-ready", section: "report", label: "People, office and governance", Component: TeamReadySlide, chrome: true },
  { id: "challenges", section: "report", label: "Challenges and how we solved them", Component: ChallengesSlide, chrome: true },
  { id: "pilot", section: "report", label: "Soft launch and next steps", Component: PilotSlide, chrome: true },
  // How merchants use Mereb Pay: a MacBook logs in (a cursor clicks Login on
  // the way to the first feature), then one slide per dashboard sidenav item.
  { id: "merchants", section: "merchants", label: "How merchants use Mereb Pay", Component: MerchantIntroSlide, chrome: true, scene: "merchant" },
  ...merchantFeatures.map(
    (f, i): SlideDef => ({ id: `feature-${slug(f.nav)}`, section: "merchants", label: f.nav, Component: featureSlide(i), chrome: "progress", scene: "merchant", feature: i }),
  ),
  // Back out to the MacBook and iPhone: "Mereb Pay has never processed a payment."
  { id: "merchants-out", label: "The first transaction", Component: MerchantOutroSlide, chrome: true, scene: "merchant" },
  // THE DEMO. Coming from the outro, a hand taps "Scan QR" on the iPhone, it
  // zooms up and its screen turns into a see-through camera over the pairing
  // QR. The presenter's phone scans in; Pay, success and the receipt all
  // happen here. Done on the phone's receipt moves on to the finale.
  { id: "live-phone", label: "Live demo", Component: LivePhoneSlide, chrome: true, scene: "merchant" },
  // The finale: "Mereb Pay is now live" with the first transaction card.
  { id: "ceremony", label: "Mereb Pay is now live", Component: CeremonySlide, chrome: false },
  // After the finale: the report's asks, and thank you.
  { id: "asks", section: "close", label: "What we ask of our stakeholders", Component: AsksSlide, chrome: true },
  { id: "thank-you", section: "close", label: "Thank you", Component: ThankYouSlide, chrome: false },
];

const SECTION_NAMES: Record<string, string> = {
  intro: "Opening",
  about: "How Mereb Pay works",
  report: "Six-month status report",
  merchants: "How merchants use Mereb Pay",
  "merchants-out": "Live demo",
  "live-phone": "Live demo",
  ceremony: "Finale",
  close: "Closing",
};

/** The phone remote's name for the part of the show a slide belongs to. */
export function sectionName(i: number): string {
  const s = SLIDES[i];
  return (s && (SECTION_NAMES[s.section ?? s.id] ?? SECTION_NAMES[s.id])) ?? "";
}

/** Skip on the phone: the first slide of the next section (or the last slide). */
export function nextSectionStart(i: number): number {
  const here = SLIDES[i]?.section ?? SLIDES[i]?.id;
  for (let j = i + 1; j < SLIDES.length; j++) if ((SLIDES[j].section ?? SLIDES[j].id) !== here) return j;
  return SLIDES.length - 1;
}

export const CEREMONY_INDEX = Math.max(0, SLIDES.findIndex((s) => s.id === "ceremony"));
/** Where Pay happens (phone, End key). Falls back to the finale if the demo slide is removed. */
export const DEMO_INDEX = ((i) => (i >= 0 ? i : CEREMONY_INDEX))(SLIDES.findIndex((s) => s.id === "live-phone"));
