/**
 * Copy for the finale (last slide, /ceremony).
 * This is a ceremonial simulation. No real payment is made.
 */

export const ceremony = {
  standby: {
    status: "AWAITING FIRST TRANSACTION",
  },
  approved: {
    /** the finale's headline; `live` is drawn in aqua */
    title: "Mereb Pay",
    live: "is now live",
    card: "THE FIRST TRANSACTION",
  },
};

/** The receipt shown on APPROVED. COMPLETED is filled with the real time of the press. */
export const receipt = {
  transaction: "#000001",
  amount: "ETB 100.00",
  merchant: "Mereb Pay",
  labels: {
    transaction: "TRANSACTION",
    amount: "AMOUNT",
    merchant: "MERCHANT",
    completed: "COMPLETED",
  },
};
