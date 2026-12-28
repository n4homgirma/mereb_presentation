/**
 * THE DECK — one array, in show order.
 * Reorder or delete a line here and the whole show follows
 * (keyboard, progress bar). Keep "live-phone" (where Pay happens;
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
}

const slug = (s: string) => s.toLowerCase().replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const SLIDES: SlideDef[] = [
  // Opening: the status report's title, then the agenda for the whole deck.
  { id: "title", label: "Mereb Pay: From Licence to Launch", Component: TitleSlide, chrome: false },
  { id: "agenda", label: "What I will cover today", Component: AgendaSlide, chrome: true },
  // How Mereb Pay works, for merchants.
  { id: "what-is", label: "What is Mereb Pay?", Component: WhatIsSlide, chrome: true },
  { id: "getting-started", label: "Getting started", Component: GettingStartedSlide, chrome: true },
  { id: "customer-pays", label: "What happens when a customer pays", Component: CustomerPaysSlide, chrome: true },
  { id: "ways-to-pay", label: "Three easy ways to pay", Component: WaysToPaySlide, chrome: true },
  { id: "connected", label: "Connected services", Component: ConnectedSlide, chrome: true },
  { id: "your-money", label: "Your money", Component: YourMoneySlide, chrome: true },
  { id: "track-and-help", label: "Track sales and get help", Component: TrackAndHelpSlide, chrome: true },
  { id: "closing", label: "Your whole business, in your pocket", Component: ClosingSlide, chrome: true },
  // The six-month status report (content/report.ts).
  { id: "stand-today", label: "Where we stand today", Component: StandTodaySlide, chrome: true },
  { id: "gateway", label: "What a payment gateway is", Component: GatewaySlide, chrome: true },
  { id: "who-we-are", label: "Who Mereb Pay is", Component: WhoWeAreSlide, chrome: true },
  // Vision, mission and values (content/strategy.ts), then the MEREB showstopper:
  // full screen, and the network's wave sweeps across as the letters ignite.
  { id: "purpose", label: "Vision, mission and values", Component: PurposeSlide, chrome: true },
  { id: "mereb", label: "We are MEREB", Component: MerebSlide, chrome: false },
  { id: "journey-1", label: "Our journey, part 1", Component: JourneyPart1Slide, chrome: true },
  { id: "journey-2", label: "Our journey, part 2", Component: JourneyPart2Slide, chrome: true },
  { id: "documents", label: "Documents, policies and manuals", Component: DocumentsSlide, chrome: true },
  { id: "partners", label: "Technology and partners", Component: PartnersSlide, chrome: true },
  { id: "team-ready", label: "People, office and governance", Component: TeamReadySlide, chrome: true },
  { id: "challenges", label: "Challenges and how we solved them", Component: ChallengesSlide, chrome: true },
  { id: "pilot", label: "Soft launch and next steps", Component: PilotSlide, chrome: true },
  // How merchants use Mereb Pay: a MacBook logs in (a cursor clicks Login on
  // the way to the first feature), then one slide per dashboard sidenav item.
  { id: "merchants", label: "How merchants use Mereb Pay", Component: MerchantIntroSlide, chrome: true, scene: "merchant" },
  ...merchantFeatures.map(
    (f, i): SlideDef => ({ id: `feature-${slug(f.nav)}`, label: f.nav, Component: featureSlide(i), chrome: "progress", scene: "merchant", feature: i }),
  ),
  // Back out to the MacBook and iPhone: "Paying with Mereb Pay takes a few simple steps."
  { id: "merchants-out", label: "How a payment works", Component: MerchantOutroSlide, chrome: true, scene: "merchant" },
  // A PAYMENT, SCREEN BY SCREEN. Coming from the outro, the cursor taps "Open checkout" on the
  // iPhone and it moves left, on the checkout. Each → shows the next screen, then the finale.
  { id: "live-phone", label: "Paying with telebirr", Component: LivePhoneSlide, chrome: true, scene: "merchant" },
  // The finale: "Mereb Pay is now live" with the transaction record.
  { id: "ceremony", label: "Mereb Pay is now live", Component: CeremonySlide, chrome: false },
  // After the finale: the report's asks, and thank you.
  { id: "asks", label: "What we ask of our stakeholders", Component: AsksSlide, chrome: true },
  { id: "thank-you", label: "Thank you", Component: ThankYouSlide, chrome: false },
];

export const CEREMONY_INDEX = Math.max(0, SLIDES.findIndex((s) => s.id === "ceremony"));
/** Where Pay happens (End key). Falls back to the finale if the demo slide is removed. */
export const DEMO_INDEX = ((i) => (i >= 0 ? i : CEREMONY_INDEX))(SLIDES.findIndex((s) => s.id === "live-phone"));
