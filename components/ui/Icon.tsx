/** Simple line icons on a 24 grid, drawn in currentColor. */

const PATHS = {
  getPaid: (
    <>
      <circle cx="13" cy="6.5" r="3.5" />
      <path d="M2.5 15h3.5l4.2 3.2h6.6a1.7 1.7 0 0 0 0-3.4H12.5" />
      <path d="M6 14l2.4-1.5a2.2 2.2 0 0 1 1.2-.4h3.1a1.6 1.6 0 0 1 0 3.2" />
      <path d="M16.6 14.8l3.3-2.1a1.6 1.6 0 0 1 1.8 2.6l-4.9 3.9" />
    </>
  ),
  chart: (
    <>
      <path d="M4 4v16h16" />
      <path d="M7.5 15l3.5-3.5 3 3 5-5.5" />
      <path d="M15.5 9h3.5v3.5" />
    </>
  ),
  chartBars: (
    <>
      <path d="M4 4v16h16" />
      <path d="M8.5 16v-4M12.5 16V8M16.5 16v-6" />
    </>
  ),
  wallet: (
    <>
      <path d="M17.5 8.5v-3h-12a2 2 0 0 0 0 4" />
      <path d="M3.5 7.5v10a2 2 0 0 0 2 2h14.5v-10H5.5a2 2 0 0 1-2-2z" />
      <circle cx="16.5" cy="14.5" r="1" />
    </>
  ),
  headset: (
    <>
      <path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2" />
      <path d="M4.5 13.5h2.5v5H5.5a1 1 0 0 1-1-1zM19.5 13.5H17v5h1.5a1 1 0 0 0 1-1z" />
      <path d="M18 18.5c0 1.6-2.2 2.5-5 2.5" />
    </>
  ),
  userPlus: (
    <>
      <circle cx="9.5" cy="8" r="3.5" />
      <path d="M3 20a6.5 6.5 0 0 1 13 0" />
      <path d="M19 8v6M16 11h6" />
    </>
  ),
  idCard: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="8.5" cy="10.5" r="2" />
      <path d="M5.5 16a3 3 0 0 1 6 0" />
      <path d="M14 10h4M14 13.5h4" />
    </>
  ),
  store: (
    <>
      <path d="M3 9.5L4.8 4.5h14.4L21 9.5" />
      <path d="M3 9.5h18a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0" />
      <path d="M4.5 12v8h15v-8" />
      <path d="M10 20v-4.5h4V20" />
    </>
  ),
  bag: (
    <>
      <path d="M5 8h14l-1.1 12H6.1z" />
      <path d="M9 10V6.5a3 3 0 0 1 6 0V10" />
    </>
  ),
  phone: (
    <>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.2" />
      <path d="M11 18.2h2" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z" />
      <path d="M9 12l2 2 4-4.2" />
    </>
  ),
  inbox: (
    <>
      <path d="M3.5 13.5l2.5-8h12l2.5 8v5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z" />
      <path d="M3.5 13.5h5l1 2h5l1-2h5" />
    </>
  ),
  bell: (
    <>
      <path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z" />
      <path d="M10 20.5a2 2 0 0 0 4 0" />
    </>
  ),
  link: (
    <>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </>
  ),
  qr: (
    <>
      <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1" />
      <rect x="14" y="3.5" width="6.5" height="6.5" rx="1" />
      <rect x="3.5" y="14" width="6.5" height="6.5" rx="1" />
      <path d="M14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM14 20.5h2M18.5 14h2v2" />
    </>
  ),
  plus: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  bank: (
    <>
      <path d="M3 9.5L12 4l9 5.5z" />
      <path d="M6 12.5v5M10 12.5v5M14 12.5v5M18 12.5v5" />
      <path d="M3.5 20.5h17" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  // ── product UI ──
  grid: <path d="M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z" />,
  users: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.3a3 3 0 0 1 0 5.4M17.5 14.3a5 5 0 0 1 3 4.7" />
    </>
  ),
  list: <path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" />,
  gauge: (
    <>
      <path d="M4.2 17.5a8.5 8.5 0 1 1 15.6 0" />
      <path d="M12 14l3.5-4" />
    </>
  ),
  card: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="M3 10h18M7 15h3" />
    </>
  ),
  refund: <path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5M4.5 4.5V9H9" />,
  arrows: <path d="M4 8.5h15l-3.5-3.5M20 15.5H5l3.5 3.5" />,
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="14.5" rx="2" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M20 20l-4.2-4.2" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </>
  ),
  chevronDown: <path d="M6 9.5l6 6 6-6" />,
  chevronLeft: <path d="M14.5 6l-6 6 6 6" />,
  chevronRight: <path d="M9.5 6l6 6-6 6" />,
  chevronsLeft: <path d="M12 6l-6 6 6 6M18.5 6l-6 6 6 6" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  logout: <path d="M14 4.5h4.5A1.5 1.5 0 0 1 20 6v12a1.5 1.5 0 0 1-1.5 1.5H14M10 8l-4 4 4 4M6 12h10" />,
  receipt: <path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2zM9 8.5h6M9 12h6M9 15.5h4" />,
  copy: (
    <>
      <rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2" />
      <path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5" />
    </>
  ),
  translate: <path d="M4 5.5h9M8.5 3.5v2M6 5.5c.8 3.5 3 6 6 7.5M11 5.5c-.8 3.5-3 6-6 7.5M12.5 20.5l4-9 4 9M14 17.5h5" />,
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
  filePlus: <path d="M6 3.5h8l4 4v13H6zM14 3.5v4h4M12 11v6M9 14h6" />,
  // ── status report ──
  seal: (
    <>
      <path d="M12 3l2.1 1.6 2.6-.2.9 2.5 2.3 1.3-.6 2.6 1.1 2.4-2 1.7-.3 2.6-2.6.5L14 20.2l-2-1.4-2 1.4-1.5-2.2-2.6-.5-.3-2.6-2-1.7 1.1-2.4-.6-2.6 2.3-1.3.9-2.5 2.6.2z" />
      <path d="M9 12l2 2 4-4.2" />
    </>
  ),
  coins: (
    <>
      <ellipse cx="9" cy="7" rx="5.5" ry="2.5" />
      <path d="M3.5 7v4c0 1.4 2.5 2.5 5.5 2.5M3.5 11v4c0 1.4 2.5 2.5 5.5 2.5" />
      <ellipse cx="15" cy="13" rx="5.5" ry="2.5" />
      <path d="M9.5 13v4c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-4" />
    </>
  ),
  book: (
    <>
      <path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z" />
      <path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3M9 7.5h6M9 11h6" />
    </>
  ),
  plug: <path d="M9 3v5M15 3v5M6.5 8h11v3a5.5 5.5 0 0 1-11 0zM12 16.5V21" />,
  rocket: (
    <>
      <path d="M14.5 4.5c2.5-1 4.5-1 5-1 0 .5 0 2.5-1 5L13 14l-3-3z" />
      <path d="M10 11l-3.5-.5L4 13l4 1M13 14l.5 3.5L11 20l-1-4" />
      <circle cx="15.5" cy="8.5" r="1.2" />
      <path d="M6.5 17.5L4 20" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </>
  ),
  shuffle: <path d="M3.5 7h3.5c4 0 6 10 10 10h3.5M17.5 14l3 3-3 3M3.5 17h3.5c1.6 0 2.8-1.6 3.8-3.5M13.2 10.5c1-1.9 2.2-3.5 3.8-3.5h3.5M17.5 4l3 3-3 3" />,
  checkCircle: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.5 12.2l2.4 2.4 4.6-4.8" />
    </>
  ),
  fileMoney: (
    <>
      <path d="M6 3.5h8l4 4v13H6zM14 3.5v4h4" />
      <path d="M13.5 11.5h-2.2a1.3 1.3 0 0 0 0 2.6h1.4a1.3 1.3 0 0 1 0 2.6H10.5M12 10.5v1M12 16.7v1" />
    </>
  ),
  code: <path d="M8.5 8l-4 4 4 4M15.5 8l4 4-4 4M13.5 5.5l-3 13" />,
  refresh: <path d="M19.5 12a7.5 7.5 0 0 1-13.2 4.9M4.5 12a7.5 7.5 0 0 1 13.2-4.9M17.7 3.5v3.6h-3.6M6.3 20.5v-3.6h3.6" />,
  building: (
    <>
      <path d="M6 20.5V4h12v16.5M3.5 20.5h17" />
      <path d="M9.5 7.5h1M13.5 7.5h1M9.5 11h1M13.5 11h1M9.5 14.5h1M13.5 14.5h1M10.5 20.5v-3h3v3" />
    </>
  ),
  scales: (
    <>
      <path d="M12 4v16M7.5 20.5h9M5 7.5h14" />
      <path d="M5 7.5l-2.5 6a3 3 0 0 0 5 0zM19 7.5l-2.5 6a3 3 0 0 0 5 0z" />
    </>
  ),
  megaphone: (
    <>
      <path d="M4 10v4h3l8 4.5v-13L7 10z" />
      <path d="M7 14l1.5 5h2.5l-1.3-4.3M18.5 9.5a3.5 3.5 0 0 1 0 5" />
    </>
  ),
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {PATHS[name]}
    </svg>
  );
}

/** Icon in a quiet ring: the deck's one icon treatment. */
export function IconBadge({ name, size = "md" }: { name: IconName; size?: "md" | "lg" }) {
  const box = size === "lg" ? "size-[6rem]" : "size-[4.75rem]";
  const icon = size === "lg" ? "size-[2.875rem]" : "size-[2.25rem]";
  return (
    <span className={`inline-flex ${box} shrink-0 items-center justify-center rounded-full border border-aqua/35 bg-deep/70 text-aqua`}>
      <Icon name={name} className={icon} />
    </span>
  );
}
