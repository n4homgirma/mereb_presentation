/**
 * "How merchants use Mereb Pay": a MacBook logs in to the merchant dashboard,
 * then one slide per sidenav item.
 *
 * Wording marked PDF comes from "MerebPay: How It Works After Launch".
 * Wording marked DRAFT was written from the screen's name (approved as
 * drafts on 21 Dec 2026); edit freely.
 */
import { livePhone } from "./deck";
import type { IconName } from "@/components/ui/Icon";

export const merchantIntro = {
  eyebrow: "For merchants",
  headline: "How merchants use Mereb Pay",
  body: "On the website or the app.", // PDF: "Download the app or open the website"
  login: "Login",
};

/** Back out to the MacBook and iPhone, right before the live demo.
 *  Its headline is `firstTransaction` in content/deck.ts. */
export const merchantOutro = {
  checkout: livePhone.checkoutButton, // the phone's button, tapped to open the checkout on the live demo
};

export interface Feature {
  /** must match the sidenav label in content/product.ts */
  nav: string;
  icon: IconName;
  headline: string;
  body: string;
}

export const merchantFeatures: Feature[] = [
  {
    nav: "Dashboard",
    icon: "grid",
    headline: "Your business at a glance",
    body: "Your balance, every payment and how sales are going, all on one screen.", // PDF: see every sale in one place
  },
  {
    nav: "Notifications",
    icon: "bell",
    headline: "Know the moment you’re paid",
    body: "You see each payment straight away, as soon as it lands.", // PDF: "You are told"
  },
  {
    nav: "Wallet",
    icon: "wallet",
    headline: "Your money, under your control",
    body: "Every payment you receive is kept here. Check your balance any time, and top up when you need to make payments of your own.", // PDF
  },
  {
    nav: "Daily Limit",
    icon: "gauge",
    headline: "Know your daily limit",
    body: "See how much your account can take in and send out each day.", // DRAFT
  },
  {
    nav: "Customers",
    icon: "users",
    headline: "Know who pays you",
    body: "Everyone who has paid you, in one list.", // DRAFT
  },
  {
    nav: "Transactions",
    icon: "list",
    headline: "Every sale, recorded",
    body: "Every payment is recorded for you. Look back at past payments in seconds.", // PDF
  },
  {
    nav: "Reports & Analytics",
    icon: "chartBars",
    headline: "See how your business is doing",
    body: "See your best days and busy times, and how your sales change over time.", // PDF
  },
  {
    nav: "Support Ticket",
    icon: "headset",
    headline: "Help, built in",
    body: "Send a question from inside the app and follow your request until it is solved. No need to call or visit an office.", // PDF
  },
  {
    nav: "Payment Methods",
    icon: "card",
    headline: "Every way your customers pay",
    body: "Bank accounts and cards through EthSwitch, plus telebirr wallets. Customers pay with what they already have.", // PDF
  },
  {
    nav: "Refund Management",
    icon: "refund",
    headline: "Refunds, handled",
    body: "Send a payment back to a customer when you need to.", // DRAFT
  },
  {
    nav: "Chargebacks",
    icon: "shield",
    headline: "Disputes, in one place",
    body: "See and respond when a customer questions a payment.", // DRAFT
  },
  {
    nav: "Settlement",
    icon: "arrows",
    headline: "From your wallet to your bank",
    body: "Move your money to your bank account whenever you choose, and see what you have moved.", // PDF
  },
];
