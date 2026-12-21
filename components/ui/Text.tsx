"use client";

import { motion } from "framer-motion";
import { isTodo } from "@/lib/placeholders";
import { rise } from "@/lib/motion";

/** Small-caps aqua label. Shares a layoutId so it glides between slides. */
export function Eyebrow({ children, className = "", shared = true }: { children: React.ReactNode; className?: string; shared?: boolean }) {
  return (
    <motion.p variants={rise} className={`eyebrow ${className}`}>
      <motion.span layoutId={shared ? "eyebrow" : undefined} className="inline-block" transition={{ type: "spring", stiffness: 160, damping: 24 }}>
        {children}
      </motion.span>
    </motion.p>
  );
}

/**
 * Renders a value from content/placeholders.ts. While it still says TODO it
 * is drawn in warning yellow so an unfilled slide is unmissable.
 */
export function Fill({
  value,
  className = "",
  onLight = false,
}: {
  value: string;
  className?: string;
  /** on white product screens yellow text is unreadable: use a yellow highlight instead */
  onLight?: boolean;
}) {
  const todo = isTodo(value);
  const todoClass = onLight ? "rounded-[0.25em] bg-warning px-[0.35em] text-ui-ink" : `text-warning ${className}`;
  return (
    <span data-placeholder={todo ? "todo" : undefined} className={todo ? todoClass : className}>
      {value}
    </span>
  );
}
