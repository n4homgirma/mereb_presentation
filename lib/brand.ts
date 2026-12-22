/**
 * Mereb Pay brand tokens — the single source of truth.
 * Components never hardcode a hex value: they use Tailwind classes
 * (bg-deep, text-aqua …) which resolve to the CSS variables emitted here,
 * or import `colors` / `rgb()` directly (canvas code).
 */

export const colors = {
  /** Anchor Blue — primary */
  anchor: "#003C7D",
  /** Deep — gradient base */
  deep: "#001C3C",
  /** Connection Aqua — the only accent */
  aqua: "#3CDBC0",
  /** Cloud — text */
  cloud: "#F5F6F1",
  /** Warning — unfilled placeholders only */
  warning: "#FFD37A",
  /** Status report partner table only: complete (green) and in progress (amber) */
  statusDone: "#6BD88F",
  statusPending: "#F2A93B",
} as const;

export type BrandColor = keyof typeof colors;

/**
 * The light palette of the Mereb Pay product itself (checkout, receipt,
 * dashboard), matched to the real product screens. Used only inside the
 * recreated product UI, never on deck slides.
 */
export const productColors = {
  surface: "#FFFFFF",
  canvas: "#F4F6F9",
  line: "#E4E8EE",
  muted: "#6B7684",
  ink: "#0D1F3C",
  button: "#0A4C9A",
  success: "#27A46B",
  /** presenter controls only (the remote's Reset); never on the projected screen */
  danger: "#D64545",
} as const;

export type RGB = readonly [number, number, number];

export function rgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
}

export const typography = {
  family: "Albert Sans",
  weights: [400, 500, 600, 700, 800] as const,
  headline: { weight: 800, tracking: "-0.02em" },
  eyebrow: { weight: 600, tracking: "0.34em" },
} as const;

/** The deck is designed at 1920×1080 and scaled to fit (1rem = 16 design px). */
export const stage = { width: 1920, height: 1080 } as const;

/** Motion tokens shared by every slide. */
export const motionTokens = {
  spring: { type: "spring", stiffness: 140, damping: 22, mass: 1 },
  softSpring: { type: "spring", stiffness: 90, damping: 20, mass: 1 },
  ease: [0.22, 1, 0.36, 1],
  stagger: 0.09,
} as const;

/** The woven-net canvas behind every slide. */
export const networkTokens = {
  nodes: 140,
  maxDpr: 2,
  /** wavefront crossing time during PROCESSING (ms) */
  waveMs: 2200,
} as const;

/** Ceremony timing (ms). Processing ticks three steps across this window. */
export const ceremonyTiming = {
  processingMs: 2400,
  payCooldownMs: 3000,
} as const;

/** CSS custom properties, injected on <html>. */
export function cssVariables(): Record<string, string> {
  return {
    "--mp-anchor": colors.anchor,
    "--mp-deep": colors.deep,
    "--mp-aqua": colors.aqua,
    "--mp-cloud": colors.cloud,
    "--mp-warning": colors.warning,
    "--mp-status-done": colors.statusDone,
    "--mp-status-pending": colors.statusPending,
    "--mp-ui-surface": productColors.surface,
    "--mp-ui-canvas": productColors.canvas,
    "--mp-ui-line": productColors.line,
    "--mp-ui-muted": productColors.muted,
    "--mp-ui-ink": productColors.ink,
    "--mp-ui-button": productColors.button,
    "--mp-ui-success": productColors.success,
    "--mp-ui-danger": productColors.danger,
    "--mp-headline-tracking": typography.headline.tracking,
    "--mp-eyebrow-tracking": typography.eyebrow.tracking,
  };
}
