/**
 * Vision, mission and values. Source: Corporate Strategy FY2027–FY2029, page 11.
 * Edit wording here; the "Vision, mission and values" and "We are MEREB" slides follow.
 */

/** Footer line on the vision slide (the source page's footer, without its page number). */
export const strategyFooter = "Corporate Strategy FY2027–FY2029 | Email: merebpay@merebpay.com | Website: www.merebpay.com";

export const purpose = {
  eyebrow: "Who Mereb Pay is",
  headline: "Our vision, mission and values",
  vision: { label: "Vision", body: "To be Africa’s most trusted payment gateway." },
  mission: {
    label: "Mission",
    body: "To make payments simple, safe and fast for every business and customer in Ethiopia, and then across Africa.",
  },
  valuesTitle: "Core values",
  /** `letter` is the value's place in M·E·R·E·B */
  values: [
    { letter: "M", title: "Merchant first", body: "We listen to merchants and respond quickly, because their success is our success." },
    { letter: "E", title: "Ease", body: "We make payments simple for every business and customer." },
    { letter: "R", title: "Reliability", body: "We deliver on every payment, every time, and settle every birr on time." },
    { letter: "E", title: "Ethics", body: "We act with integrity and protect our customers’ money and data." },
    { letter: "B", title: "Better together", body: "We grow together with our customers, partners and the Yehulu family." },
  ],
};

/** The showstopper: "We are MEREB: Merchant first, Ease, Reliability, Ethics, Better together." */
export const weAreMereb = {
  lead: "We are",
  word: "MEREB",
  sentence: "We are MEREB: Merchant first, Ease, Reliability, Ethics, Better together.",
  /** the value each letter stands for, in order */
  values: purpose.values.map((v) => v.title),
};
