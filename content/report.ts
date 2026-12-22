/**
 * Every word of the six-month status report, merged into the deck.
 * Source: "Mereb Pay Six-Month Status Report" (Tsegab Samuel, 22 December 2026).
 * Nothing from it is left out: edit wording here, the slides follow.
 * Icons are named from components/ui/Icon.tsx.
 */
import type { IconName } from "@/components/ui/Icon";

/** The footer line on every report slide. */
export const reportFooter = "Mereb Payment Technology S.C. | Six-Month Status Report";

/** Title slide: the report's title (the deck's "Soft launch & demo" sits above it as a label). */
export const reportTitle = {
  label: "Soft launch & demo",
  headline: "Mereb Pay: From Licence to Launch",
  subtitle: "Six-month status report to stakeholders",
  presenter: "Presented by Tsegab Samuel, Chief Executive Officer",
  date: "22 December 2026",
  tagline: "Every payment, connected.",
};

/** Agenda: the report's ten topics, plus where the product walkthrough and the demo sit. */
export const agenda = {
  eyebrow: "Agenda",
  headline: "What I will cover today",
  items: [
    "How Mereb Pay works",
    "Where we stand today",
    "What a payment gateway is",
    "Who Mereb Pay is",
    "Our journey, step by step",
    "Documents, policies and manuals",
    "Technology and partners",
    "People, office and governance",
    "Challenges and how we solved them",
    "Soft launch and next steps",
    "Live demo: the first transaction",
    "What we ask of you",
  ],
};

export const standToday = {
  eyebrow: "Where we stand today",
  headline: "In six months, Mereb Pay became ready to launch",
  tiles: [
    { icon: "seal", title: "Licensed", body: "National Bank of Ethiopia licence granted on 11 September 2026", strong: true },
    { icon: "coins", title: "ETB 14.1 million", body: "Paid-up capital from 21 shareholders, released for operations", strong: true },
    { icon: "shield", title: "Security certified", body: "INSA security certification obtained", strong: true },
    { icon: "book", title: "16 documents", body: "Policies, procedures and manuals required by the National Bank", strong: false },
    { icon: "plug", title: "2 rails tested", body: "EthSwitch and telebirr integration tests completed", strong: false },
    { icon: "rocket", title: "23 December", body: "Soft launch with Holding Group companies, starting with Noble", strong: false },
  ] satisfies { icon: IconName; title: string; body: string; strong: boolean }[],
};

export const gateway = {
  eyebrow: "What a payment gateway is",
  headline: "A payment gateway links a business to every bank and wallet",
  lead: "A payment gateway is the secure link between a business and the banks and wallets its customers use. With one connection, a merchant can accept payment from any customer, online or in person.",
  steps: [
    { icon: "user", title: "Customer pays", body: "By payment link, QR code, website or app" },
    { icon: "shuffle", title: "Mereb Pay routes", body: "Sends the request to the bank or wallet through EthSwitch or a direct link" },
    { icon: "bank", title: "Bank approves", body: "The customer’s bank or wallet approves and confirms" },
    { icon: "checkCircle", title: "Instant confirmation", body: "Merchant and customer are told at once" },
    { icon: "getPaid", title: "Merchant is paid", body: "Payments reconciled and paid out the next business day" },
  ] satisfies { icon: IconName; title: string; body: string }[],
  licence: {
    label: "Mereb Pay’s licence:",
    body: "a payment system operator licence from the National Bank of Ethiopia, covering payment gateway (aggregator) and POS services. Other licensed gateways include ArifPay, Chapa and SantimPay.",
  },
};

export const whoWeAre = {
  eyebrow: "Who Mereb Pay is",
  headline: "Mereb Pay is the payment gateway of the Yehulu Holding Group",
  facts: [
    { label: "Legal name", value: "Mereb Payment Technology Share Company" },
    { label: "Licence", value: "Payment system operator (gateway and POS), 11 September 2026" },
    { label: "Capital", value: "ETB 14.1 million paid-up, from 21 shareholders" },
    { label: "Head office", value: "Lemikura Sub-City, Addis Ababa" },
    { label: "Group", value: "One of 12 companies in the Yehulu Holding Group" },
    { label: "Target", value: "200,000 active merchants by June 2029" },
  ],
  productsTitle: "Products ready at launch",
  products: [
    { icon: "link", label: "Online payments and payment links" },
    { icon: "phone", label: "Payment requests" },
    { icon: "chartBars", label: "Merchant dashboard" },
    { icon: "fileMoney", label: "Loan repayment collection" },
    { icon: "code", label: "Developer tools and test sandbox" },
    { icon: "refresh", label: "Automatic reconciliation" },
  ] satisfies { icon: IconName; label: string }[],
  band: "Accepts bank transfers, telebirr, CBE Birr, M-PESA and Yehulu Birr. Card acceptance is planned through Bank of Abyssinia.",
};

export interface TimelineEntry {
  when: string;
  title: string;
  body: string;
}

export const journeyPart1 = {
  eyebrow: "Our journey, step by step",
  headline: "Part 1: Licensing and company setup",
  entries: [
    {
      when: "Jun to Aug",
      title: "Licence application",
      body: "Prepared the business plan, submitted the application and documents to the National Bank, answered its review, and built the platform.",
    },
    {
      when: "11 Sep",
      title: "Licence granted",
      body: "The National Bank of Ethiopia granted our payment system operator licence. Tax number and business registration obtained.",
    },
    {
      when: "September",
      title: "Platform tested and sent to INSA",
      body: "Mobile app and portal completed, internal testing passed, and the system submitted for security certification.",
    },
    {
      when: "13 to 15 Oct",
      title: "Bank accounts and capital request",
      body: "Accounts opened at Dashen and Sidama Banks. Budget plan and capital release request sent to the National Bank. Documents sent to EthSwitch.",
    },
    {
      when: "23 Oct",
      title: "Capital released and first hire",
      body: "The National Bank released the blocked capital. Settlement and Reconciliation Officer hired. EthSwitch integration started.",
    },
  ] satisfies TimelineEntry[],
};

export const journeyPart2 = {
  eyebrow: "Our journey, step by step",
  headline: "Part 2: Partners and launch readiness",
  entries: [
    {
      when: "31 Oct",
      title: "Sponsor bank and governance",
      body: "Sponsorship account moved to Awash Bank. Governance documents received from New Paradigm. Office construction restarted.",
    },
    {
      when: "4 to 6 Nov",
      title: "Partner integration requests",
      body: "Letters sent to CBE, telebirr, M-PESA and Bank of Abyssinia. Direct integration started with all four partners.",
    },
    {
      when: "11 to 13 Nov",
      title: "Settlement bank and Board update",
      body: "Awash Bank confirmed as sponsorship and settlement bank. Full status presented to the Holding Group Board and CEOs.",
    },
    {
      when: "Late Nov",
      title: "Security certification",
      body: "INSA security certification obtained. Due diligence documents sent to CBE, Bank of Abyssinia and Abay Bank.",
    },
    {
      when: "December",
      title: "Ready to launch",
      body: "Three-year strategy finalised. EthSwitch and telebirr integration tests completed. Soft launch plan sent to the Board. Five staff ready.",
    },
  ] satisfies TimelineEntry[],
};

export const documents = {
  eyebrow: "Documents, policies and manuals",
  headline: "All documents required by the National Bank are complete",
  counts: [
    { n: "8", title: "Policies and procedures", body: "Prepared with New Paradigm Training and Consulting", accent: false },
    { n: "1", title: "HR Manual", body: "Prepared with New Paradigm Training and Consulting", accent: false },
    { n: "7", title: "Manuals and procedures", body: "Developed in house by the Mereb Pay team", accent: true },
  ],
  lists: [
    {
      title: "Key compliance documents",
      items: [
        "Risk Management Framework",
        "Fraud Detection Implementation Framework",
        "Anti-Money Laundering and Counter-Terrorism Financing Policy",
        "Information Security and Data Protection Policies",
      ],
    },
    {
      title: "Strategy and governance",
      items: [
        "Corporate Strategy FY2027 to FY2029, reviewed by the Board Chairperson",
        "Governance framework, delegation of authority and board bylaws",
        "Soft launch and pilot plan",
        "Partner letters and due diligence documents",
      ],
    },
  ],
};

export const partners = {
  eyebrow: "Technology and partners",
  headline: "The platform is certified and the first payment rails are tested",
  columns: { partner: "Partner", role: "Role", status: "Status" },
  rows: [
    { partner: "Pitron Tech Solution", role: "Builds our mobile app and portal", status: "Completed and tested", done: true },
    { partner: "INSA", role: "National security certification", status: "Certificate obtained", done: true },
    { partner: "EthSwitch", role: "National switch to all banks and wallets", status: "Integration test completed", done: true },
    { partner: "telebirr", role: "Largest mobile wallet in Ethiopia", status: "Integration test completed", done: true },
    { partner: "Awash Bank", role: "Sponsorship and settlement bank", status: "Account opened and confirmed", done: true },
    { partner: "CBE and CBE Birr", role: "Bank and wallet payments", status: "Due diligence under way", done: false },
    { partner: "M-PESA", role: "Mobile wallet", status: "Integration request submitted", done: false },
    { partner: "Bank of Abyssinia", role: "Visa and Mastercard card acceptance", status: "Request under review", done: false },
  ],
  legend: { done: "Green: complete.", pending: "Amber: in progress." },
};

export const teamReady = {
  eyebrow: "People, office and governance",
  headline: "The team, office and Board are in place for launch",
  cards: [
    {
      icon: "users",
      title: "People",
      body: "Our Settlement and Reconciliation Officer has worked with us since October. Five staff have accepted offers for the soft launch, and Yehulu SACCO staff support the pilot.",
    },
    {
      icon: "building",
      title: "Office",
      body: "Nigat Construction has finished the main office work, and furniture is being completed. We use the Yehulu SACCO office in the meantime.",
    },
    {
      icon: "scales",
      title: "Governance",
      body: "A Board of five to seven directors, at least one-third independent, with Audit and Risk, Governance and HR, and Technology committees.",
    },
    {
      icon: "megaphone",
      title: "Marketing",
      body: "A launch promotion is agreed with Resonance Media and is ready to run when we go live.",
    },
  ] satisfies { icon: IconName; title: string; body: string }[],
};

export const challenges = {
  eyebrow: "Challenges and how we solved them",
  headline: "Every delay was worked through, and none blocks the launch",
  lead: "We planned to start on 1 November. Outside dependencies took longer, so the start moved to December.",
  columns: { challenge: "Challenge", solved: "How we solved it" },
  rows: [
    {
      challenge: "Capital was blocked until the National Bank approved our budget",
      solved: "Sent the budget plan and release request on 14 October; capital released by 23 October",
    },
    {
      challenge: "Opening the sponsor bank account was slow",
      solved: "Moved the sponsorship and settlement account to Awash Bank, confirmed 11 November",
    },
    {
      challenge: "Integrations depend on partner teams",
      solved: "Joint working group with EthSwitch and Pitron; EthSwitch and telebirr tests now complete",
    },
    {
      challenge: "The office missed its 18 October handover",
      solved: "Followed up with the contractor and used the Yehulu SACCO office meanwhile",
    },
    {
      challenge: "New staff take time to join",
      solved: "Yehulu SACCO staff support us; five staff are now ready for launch",
    },
  ],
};

export const pilot = {
  eyebrow: "Soft launch and next steps",
  headline: "Soft launch on 23 December, then an eight-week pilot",
  stages: [
    { when: "23 Dec", title: "Soft launch", body: "Noble goes live with our five-person team", strong: true },
    { when: "After launch", title: "Board training", body: "Operations, risk and the pilot plan", strong: false },
    { when: "From 30 Dec", title: "Wave 2", body: "Pitron and Idea Financing", strong: false },
    { when: "From 6 Jan", title: "Wave 3", body: "Got Construction and New Paradigm", strong: false },
    { when: "From 13 Jan", title: "Wave 4", body: "Yehulu SACCO, Microfinance, Insurance, Foundation and Investment Bank", strong: false },
    { when: "17 Feb", title: "Go or no-go", body: "The Board decides on full commercial launch", strong: true },
  ],
  note: "Each wave starts only when the previous one is stable. After the pilot we add more bank and wallet rails and open to independent merchants.",
};

export const asks = {
  eyebrow: "What we ask of you",
  headline: "What we ask of our stakeholders",
  items: [
    { title: "Endorse the soft launch", body: "Support the 23 December soft launch and the eight-week pilot plan." },
    {
      title: "Make Mereb Pay the group’s payment rail",
      body: "All group companies sign service agreements and use Mereb Pay for collections and payouts.",
    },
    { title: "Set the Board training date", body: "Hold the training shortly after the soft launch, so directors see the live system." },
    { title: "Support the capital plan", body: "The strategy calls for ETB 100 million of new capital in the 2027 financial year." },
    { title: "Open doors with partners", body: "Help us complete the remaining integrations with CBE, M-PESA and Bank of Abyssinia." },
  ],
};

export const thankYou = {
  headline: "Thank you",
  tagline: "Every payment, connected.",
  contact: ["Tsegab Samuel, Chief Executive Officer", "Mereb Payment Technology S.C.", "tsegab.samuel@merebpay.com"],
};
