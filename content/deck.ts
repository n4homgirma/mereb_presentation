/**
 * Every word on the content slides. Source: "MerebPay: How It Works After Launch".
 * Edit freely; the layout adapts. Icons are named from components/ui/Icon.tsx.
 */
import type { IconName } from "@/components/ui/Icon";

export const title = {
  headline: "Mereb Pay\nSoft Launch & Demo", // \n = line break
  date: "22 DECEMBER 2026",
};

export const whatIs = {
  eyebrow: "Overview",
  headline: "What is Mereb Pay?",
  lead: "Think of it as your shop’s cash register, bank teller and sales notebook, all inside your phone.",
  body: "Customers pay you through it, your money is kept safe in it, and you can see every sale in one place.",
  tiles: [
    { icon: "getPaid", label: "Get paid" },
    { icon: "chart", label: "See your sales" },
    { icon: "wallet", label: "Manage your money" },
    { icon: "headset", label: "Get help" },
  ] satisfies { icon: IconName; label: string }[],
};

export const gettingStarted = {
  eyebrow: "Getting started",
  headline: "Getting started takes three steps",
  steps: [
    { icon: "userPlus", title: "Sign up", body: "Download the app or open the website and create a business account." },
    {
      icon: "idCard",
      title: "Confirm who you are",
      body: "Upload your ID and business papers so we know the account is really yours.",
    },
    {
      icon: "store",
      title: "Start selling",
      body: "Once approved, you can start receiving payments from customers right away.",
    },
  ] satisfies { icon: IconName; title: string; body: string }[],
};

export const customerPays = {
  eyebrow: "Every payment",
  headline: "What happens when a customer pays",
  steps: [
    { icon: "bag", title: "Customer buys", body: "They choose to pay you with Mereb Pay" },
    { icon: "phone", title: "Customer pays", body: "By link, QR code or phone prompt" },
    { icon: "shield", title: "Mereb Pay checks it", body: "Makes sure the payment is real and safe" },
    { icon: "inbox", title: "Money arrives", body: "It lands in your Mereb Pay wallet" },
    { icon: "bell", title: "You are told", body: "You see the payment straight away" },
  ] satisfies { icon: IconName; title: string; body: string }[],
  note: "All of this takes only a few seconds. No cash to count and no paper receipts to lose.",
};

export const waysToPay = {
  eyebrow: "Ways to pay",
  headline: "Three easy ways for customers to pay",
  methods: [
    {
      icon: "link",
      title: "Payment link",
      body: "You send a link by SMS, WhatsApp, Telegram or email. The customer taps it and pays. Great for selling online or from a distance.",
    },
    {
      icon: "qr",
      title: "QR code",
      body: "Print it at your counter or show it on your phone. The customer scans it with their phone and pays in seconds.",
    },
    {
      icon: "phone",
      title: "Phone prompt",
      body: "Also called USSD Push. A payment request pops up on the customer’s phone. They enter their PIN to approve. Works on any phone, even without internet.",
    },
  ] satisfies { icon: IconName; title: string; body: string }[],
};

export const connected = {
  eyebrow: "Connected",
  headline: "Connected to the services people already use",
  intro:
    "Mereb Pay is now successfully connected with two of Ethiopia’s main payment services, so your customers can pay with what they already have.",
  services: [
    // logo: a file in public/logos/ (SVG or PNG). Until it exists, a check mark shows instead.
    { name: "EthSwitch", logo: "/logos/eth.png", body: "Lets customers pay straight from their bank account or bank card, across the banks in Ethiopia." },
    { name: "telebirr", logo: "/logos/tele.png", body: "Lets customers pay from their telebirr mobile money wallet." },
  ],
  band: "Bank or mobile money, link, QR code or phone prompt: one Mereb Pay account receives it all.",
};

export const yourMoney = {
  eyebrow: "Your wallet",
  headline: "Your money, under your control",
  rows: [
    { icon: "wallet", title: "Your wallet", body: "Every payment you receive is kept here. Check your balance any time." },
    { icon: "plus", title: "Add money", body: "Top up your wallet when you need to make payments of your own." },
    { icon: "bank", title: "Take money out", body: "Move your money to your bank account whenever you choose." },
  ] satisfies { icon: IconName; title: string; body: string }[],
  card: {
    label: "Wallet balance",
    title: "Always up to date",
    bullets: ["See what came in today", "See what you moved to the bank", "No surprises"],
  },
};

export const trackAndHelp = {
  eyebrow: "Insight & support",
  headline: "See how your business is doing, and get help",
  columns: [
    {
      icon: "chartBars",
      title: "Track your sales",
      bullets: ["Every sale is recorded for you", "See your best days and busy times", "Look back at past payments in seconds"],
    },
    {
      icon: "headset",
      title: "Help built in",
      bullets: ["Send a question from inside the app", "Follow your request until it is solved", "No need to call or visit an office"],
    },
  ] satisfies { icon: IconName; title: string; bullets: string[] }[],
};

export const closing = {
  headline: "Your whole business, in your pocket",
  lines: ["Pay by link, QR code or phone prompt", "Works with EthSwitch and telebirr"],
};

export const firstTransaction = {
  eyebrow: "The first transaction",
  line1: "Mereb Pay has never processed a payment.",
  line2: "That changes in a moment.",
};

/** Slide before the finale: the presenter's phone scans in, and the screen mirrors it. */
export const livePhone = {
  eyebrow: "Live demo",
  waiting: {
    headline: "Scan to start the demo",
    body: "Scan this code with the phone that will make the first payment.",
    scanHint: "Point the phone camera here",
    noNetwork: "No network found. Connect the laptop to Wi-Fi or a hotspot, then restart the show.",
  },
  /** the iPhone's button on the merchant outro, tapped to open the camera */
  scanButton: "Scan QR",
  cameraLabel: "Scan QR code",
  /** right-hand narration once the phone is on screen, keyed by the live step */
  now: {
    scan: {
      title: "Scan to pay",
      body: "The customer scans the Mereb Pay QR code with their phone camera and pays in seconds.", // PDF
    },
    method: {
      title: "Choosing how to pay",
      body: "Wallets or banks. Mereb Pay is connected with two of Ethiopia’s main payment services, so customers can pay with what they already have.",
    },
    number: {
      title: "Entering the phone number",
      body: "The payment request will be sent to this number. The digits stay on the phone; only dots reach this screen.",
    },
    pay: {
      title: "Ready to pay",
      body: "One tap on Pay. Mereb Pay checks it and makes sure the payment is real and safe, then the money lands in the Mereb Pay wallet.",
    },
    pin: {
      title: "Confirming with a PIN",
      body: "The customer confirms with their PIN. Only they can approve the payment, and the PIN never leaves the phone.",
    },
    processing: {
      title: "Processing",
      body: "Mereb Pay checks it and makes sure the payment is real and safe.",
    },
    success: {
      title: "Payment successful",
      body: "ETB 100.00 paid to Mereb Pay in a few seconds. No cash to count and no paper receipts to lose.",
    },
    receipt: {
      title: "The digital receipt",
      body: "The receipt is on the phone straight away, ready to view or download. Tap Done to finish.",
    },
  },
  steps: {
    scan: { title: "Scan the code", waiting: "Waiting for the phone…", done: "Mereb Pay checkout is open on the phone" },
    order: { title: "Check the order" },
    method: { title: "Choose how to pay", waiting: "A wallet or a bank" },
    number: { title: "Enter the phone number", prefix: "+251" },
    pay: { title: "Tap Pay", waiting: "Mereb Pay checks it and makes sure the payment is real and safe", processing: "Processing…", done: "Payment successful" },
  },
};
