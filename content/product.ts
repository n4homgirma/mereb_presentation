/**
 * Everything shown on the recreated product screens: the phone checkout,
 * Payment successful, the Digital Payment Receipt, the QR modal and the
 * merchant dashboard. Matched to the real Mereb Pay screens.
 */
import { CUSTOMER_NAME, CUSTOMER_PHONE } from "./placeholders";

/** Mereb Pay's company details, as printed on its receipts. */
export const company = {
  name: "Mereb Pay",
  vatReg: "28976040010",
  tin: "0088608796",
  vatRegDate: "03/03/2017 E.C",
  poBox: "22912/1000",
  tel: "+251 944 14 20 29",
  email: "mereja@merebpay.com",
};

/** The first transaction. */
export const payment = {
  merchant: "Mereb Pay",
  description: "First transaction",
  currency: "ETB",
  amount: 100,
  amountText: "100.00",
  amountWords: "One hundred birr",
  transactionId: "#000001",
  receiptNo: "000001",
  channel: "PaymentLink",
  fee: "0.00",
  vat: "0.00",
  feeNote: "Paid by merchant",
  customerName: CUSTOMER_NAME,
  customerPhone: CUSTOMER_PHONE,
  /** used when the finale is fired from the keyboard instead of the phone */
  defaultMethod: "telebirr",
};

export interface Method {
  id: string;
  /** name on the checkout tile */
  label: string;
  /** name on the success card and receipt */
  display: string;
  /** short monogram for the tile (no third-party logos are bundled) */
  mono: string;
}

/** Wallet operators shown at checkout. */
export const wallets: Method[] = [
  { id: "telebirr", label: "telebirr", display: "Telebirr", mono: "tb" },
];

/** Banks, in the order the live checkout lists them. */
export const banks: Method[] = [
  ["Abay Bank", "AB"],
  ["Addis Bank", "AiB"],
  ["Amhara Bank", "AB"],
  ["Awash Bank", "AW"],
  ["Bank of Abyssinia", "BoA"],
  ["Berhan Bank", "BB"],
  ["Bunna Bank", "BU"],
  ["CBE", "CBE"],
  ["Dashen Bank", "DB"],
  ["Enat Bank", "EB"],
  ["Goh Betoch Bank", "GB"],
  ["H-Cash", "H-"],
  ["Hibret Bank", "HB"],
  ["Kacha", "KA"],
].map(([name, mono]) => ({ id: name.toLowerCase().replace(/\s+/g, "-"), label: name, display: name, mono }));

export const payByQr: Method & { body: string; via: string } = {
  id: "ethswitch-qr",
  label: "Pay by QR",
  display: "EthSwitch QR",
  mono: "QR",
  body: "Pay with any bank app by scanning a QR",
  via: "EthSwitch",
};

const ALL = [...wallets, ...banks, payByQr];
export function methodName(id: string | null | undefined): string {
  return ALL.find((m) => m.id === id)?.display ?? id ?? "—";
}

export const checkoutCopy = {
  orderSummary: "ORDER SUMMARY",
  merchant: "Merchant",
  description: "Description",
  amount: "Amount",
  selectMethod: "Select a payment method",
  selectHint: "Choose your preferred operator",
  wallets: "Wallets",
  banks: "Banks",
  searchBank: "Search your bank",
  phone: "Phone Number",
  phoneHint: "The payment request will be sent to this number.",
  secure: "Your payment information is encrypted and secure.",
  pay: "Pay",
  processing: "Processing payment…",
  title: "Checkout",
};

/** The PIN confirmation after Pay. */
export const PIN_LENGTH = 4;
export const pinCopy = {
  title: "Confirm payment",
  prompt: "Enter your PIN",
  hint: "Enter your 4-digit PIN to authorise this payment.",
  confirm: "Confirm",
  payingTo: "Paying",
};

export const successCopy = {
  title: "Payment successful",
  paidTo: "Paid to",
  date: "Date",
  method: "Payment method",
  paidBy: "Paid by",
  reference: "Reference",
  fee: "Transaction fee",
  receiptButton: "View & download receipt",
  help: "Need help?",
  contact: "Contact support",
};

export const receiptCopy = {
  title: "Digital Payment Receipt",
  navTitle: "Receipt",
  status: "Successful",
  customerInfo: "Customer Information",
  summary: "Transaction Summary",
  thanks: "Thank you for using Mereb Pay",
  inquiries: "For inquiries:",
  print: "Print / Download",
  done: "Done",
};

/** The QR modal slide. Deliberately NOT the remote's address: anyone in the
 *  audience could scan it. This is the checkout domain from the product. */
export const qr = {
  value: "https://checkout.merebpay.com/",
  button: "Download QR Code",
};

export const dashboard = {
  account: "Mereb Pay",
  initials: "MP",
  nav: [
    {
      group: "GENERAL",
      items: [
        ["grid", "Dashboard"],
        ["bell", "Notifications"],
        ["wallet", "Wallet"],
        ["gauge", "Daily Limit"],
        ["users", "Customers"],
        ["list", "Transactions"],
        ["chartBars", "Reports & Analytics"],
        ["headset", "Support Ticket"],
        ["card", "Payment Methods"],
      ],
    },
    {
      group: "PAYMENT",
      items: [
        ["refund", "Refund Management"],
        ["shield", "Chargebacks"],
        ["arrows", "Settlement"],
      ],
    },
  ] as const,
  filters: ["All", "Success", "Processing", "Failed", "Expired"],
  actions: [
    ["wallet", "Wallet"],
    ["chartBars", "Reports"],
    ["list", "Transactions"],
    ["bank", "Settlement"],
  ] as const,
  toast: "Payment received",
};
