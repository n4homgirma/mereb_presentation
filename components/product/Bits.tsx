"use client";

import { motion } from "framer-motion";
import { Icon, type IconName } from "@/components/ui/Icon";

/** Static language pill, as on the live checkout. */
export function LangPill() {
  return (
    <span className="inline-flex items-center gap-[0.45em] rounded-full border border-ui-line bg-ui-surface px-[0.9em] py-[0.45em] text-[0.95em] text-ui-ink shadow-[0_0.1em_0.3em_rgba(13,31,60,0.06)]">
      <Icon name="translate" className="size-[1.15em] text-ui-muted" />
      English
      <Icon name="chevronDown" className="size-[1em] text-ui-muted" />
    </span>
  );
}

/** The product's primary blue button. */
export function PrimaryButton({
  children,
  icon,
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { icon?: IconName }) {
  return (
    <button
      type="button"
      {...rest}
      className={`flex w-full items-center justify-center gap-[0.6em] rounded-[0.85em] bg-gradient-to-b from-ui-button to-anchor px-[1.2em] py-[0.95em] text-[1.05em] font-medium text-white shadow-[0_0.5em_1em_-0.4em_rgba(0,60,125,0.55)] transition-opacity disabled:opacity-60 ${className}`}
    >
      {icon && <Icon name={icon} className="size-[1.2em]" />}
      {children}
    </button>
  );
}

/** Green check in a soft halo. */
export function SuccessCheck({ animate = true }: { animate?: boolean }) {
  return (
    <motion.span
      initial={animate ? { scale: 0.6, opacity: 0 } : false}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 16 }}
      className="inline-flex size-[5.25em] items-center justify-center rounded-full border border-ui-success/25 bg-ui-success/12"
    >
      <span className="inline-flex size-[3.4em] items-center justify-center rounded-full bg-ui-success text-white">
        <svg viewBox="0 0 24 24" className="size-[1.7em]" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <motion.path
            d="M6 12.5l4 4L18 8"
            initial={animate ? { pathLength: 0 } : false}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.45, delay: animate ? 0.25 : 0 }}
          />
        </svg>
      </span>
    </motion.span>
  );
}

/** A label / value row in the product's detail tables. */
export function Row({ label, children, strong = false }: { label: string; children: React.ReactNode; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-[1.5em] border-t border-ui-line first:border-t-0">
      <dt className="py-[inherit] text-ui-muted">{label}</dt>
      <dd className={`py-[inherit] text-right text-ui-ink ${strong ? "font-semibold" : ""}`}>{children}</dd>
    </div>
  );
}
