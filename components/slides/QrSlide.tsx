"use client";

import { motion } from "framer-motion";
import { Dashboard } from "@/components/product/Dashboard";
import { QrModal } from "@/components/product/QrModal";

/** The payment-link QR modal over the (blurred) merchant dashboard. */
export function QrSlide() {
  return (
    <div className="absolute inset-0">
      <motion.div
        variants={{ initial: { opacity: 0, scale: 0.98 }, enter: { opacity: 1, scale: 1, transition: { duration: 0.6 } }, exit: { opacity: 0 } }}
        className="absolute inset-[3rem] text-[1rem]"
      >
        <div className="size-full blur-[0.3rem]" aria-hidden>
          <Dashboard paid={false} paidAt={null} method={null} />
        </div>
        <div className="absolute inset-0 rounded-[1.25rem] bg-ui-ink/25" />
      </motion.div>
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          variants={{
            initial: { opacity: 0, scale: 0.9, y: 20 },
            enter: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 160, damping: 18, delay: 0.35 } },
            exit: { opacity: 0, scale: 0.96 },
          }}
          className="w-[30em] text-[1.5rem]"
        >
          <QrModal />
        </motion.div>
      </div>
    </div>
  );
}
