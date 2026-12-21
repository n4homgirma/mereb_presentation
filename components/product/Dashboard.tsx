"use client";

import { AnimatePresence, animate as animateValue, motion } from "framer-motion";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { dashboard, methodName, payment } from "@/content/product";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { money } from "./format";

/**
 * The merchant dashboard, recreated from the live product. Before the
 * ceremony it is empty (a merchant who has never been paid). After it, the
 * first transaction lands: balance and counts tick up, the trend line rises,
 * the bell lights and a toast arrives.
 *
 * Sized in em; fills its parent.
 */
export function Dashboard({
  paid,
  paidAt,
  method,
  live = false,
  focusNav,
}: {
  paid: boolean;
  paidAt: number | null;
  method: string | null;
  /** play the arrival (count-up, line draw, toast) */
  live?: boolean;
  /** a sidenav label to spotlight (merchant feature slides); undefined = normal "Dashboard" active */
  focusNav?: string | null;
}) {
  const amount = paid ? payment.amount : 0;
  const count = paid ? 1 : 0;

  return (
    <div data-testid="dashboard" className="flex h-full w-full overflow-hidden rounded-[1.25em] bg-ui-canvas text-ui-ink">
      <Sidebar focus={focusNav} />
      <main className="relative flex min-w-0 flex-1 flex-col gap-[0.9em] px-[1.6em] py-[1.1em]">
        <TopBar notifications={count} />
        <FilterBar />

        <div className="flex items-end justify-between">
          <p className="text-[1.15em] font-semibold">
            Overview <span className="ml-[0.3em] text-[0.75em] font-normal text-ui-muted">All time · amounts as they hit your wallet</span>
          </p>
          <div className="flex gap-[0.4em] text-ui-muted">
            <IconButton name="chevronLeft" />
            <IconButton name="chevronRight" />
          </div>
        </div>

        <div className="grid grid-cols-4 gap-[0.9em]">
          <div className="rounded-[1em] bg-gradient-to-br from-deep to-anchor px-[1.3em] py-[1.1em] text-white shadow-[0_0.8em_1.6em_-0.9em_rgba(0,28,60,0.7)]">
            <p className="text-[0.95em] font-medium">Balance</p>
            <p className="tabular mt-[1.5em] text-[1.7em] font-semibold tracking-[-0.01em]">
              ETB <CountUp to={amount} decimals={2} live={live} delay={0.9} />
            </p>
          </div>
          <Stat title="Transactions" value={count} sub={amount} live={live} />
          <Stat title="Deposits" value={count} sub={amount} live={live} />
          <Stat title="Withdrawals" value={0} sub={0} live={false} />
        </div>

        <div className="flex items-center justify-between">
          <p className="text-[1.15em] font-semibold">Summary Overview</p>
          <div className="flex gap-[0.5em] text-[0.85em]">
            <span className="inline-flex items-center gap-[0.45em] rounded-[0.7em] bg-gradient-to-b from-ui-button to-anchor px-[0.95em] py-[0.55em] font-medium text-white">
              <Icon name="filePlus" className="size-[1.15em]" /> Create Payment
            </span>
            {dashboard.actions.map(([icon, label]) => (
              <span
                key={label}
                className="inline-flex items-center gap-[0.45em] rounded-[0.7em] border border-ui-line bg-ui-surface px-[0.95em] py-[0.55em] font-medium"
              >
                <Icon name={icon} className="size-[1.15em]" /> {label}
              </span>
            ))}
          </div>
        </div>

        <TrendChart paid={paid} paidAt={paidAt} live={live} />

        <div className="grid grid-cols-3 gap-[0.9em]">
          <DepositVsWithdrawal amount={amount} live={live} />
          <SuccessVsFailed count={count} live={live} />
          <MethodDistribution method={paid ? method : null} live={live} />
        </div>

        <AnimatePresence>
          {paid && live && (
            <motion.div
              key="toast"
              initial={{ opacity: 0, y: -16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 1.5, type: "spring", stiffness: 220, damping: 20 }}
              className="absolute top-[4.8em] right-[1.6em] z-10 flex items-center gap-[0.8em] rounded-[1em] border border-ui-line bg-ui-surface px-[1.1em] py-[0.8em] shadow-[0_1em_2.5em_-1em_rgba(13,31,60,0.35)]"
              data-testid="dashboard-toast"
            >
              <span className="inline-flex size-[2.2em] items-center justify-center rounded-full bg-ui-success text-white">
                <Icon name="check" className="size-[1.2em] [stroke-width:2.6]" />
              </span>
              <span>
                <span className="block text-[0.95em] font-semibold">{dashboard.toast}</span>
                <span className="block text-[0.82em] text-ui-muted">
                  ETB {payment.amountText} · {methodName(method)} · {payment.transactionId}
                </span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

/* ── pieces ───────────────────────────────────────────────────────────── */

function IconButton({ name }: { name: IconName }) {
  return (
    <span className="inline-flex size-[2.1em] items-center justify-center rounded-full border border-ui-line bg-ui-surface">
      <Icon name={name} className="size-[1.1em]" />
    </span>
  );
}

function Sidebar({ focus }: { focus?: string | null }) {
  const nav = useRef<HTMLElement>(null);
  const [spot, setSpot] = useState<{ y: number; h: number } | null>(null);
  const active = focus === undefined ? "Dashboard" : focus;

  // The spotlight glides between items. Offsets, not layout animation: the
  // dashboard may sit inside a zoomed (scaled) camera.
  useLayoutEffect(() => {
    const el = focus ? nav.current?.querySelector<HTMLElement>(`[data-nav="${CSS.escape(focus)}"]`) : null;
    setSpot(el ? { y: el.offsetTop, h: el.offsetHeight } : null);
  }, [focus]);

  return (
    <aside className="flex w-[15.5em] shrink-0 flex-col border-r border-ui-line px-[0.9em] py-[1.1em]">
      <div className="flex items-center justify-between px-[0.4em]">
        <Logo variant="horizontal" tone="dark" className="text-[1.75em]" />
        <span className="inline-flex size-[1.9em] items-center justify-center rounded-[0.5em] border border-ui-line bg-ui-surface text-ui-muted">
          <Icon name="chevronsLeft" className="size-[1em]" />
        </span>
      </div>
      <nav ref={nav} className="relative mt-[1.2em] flex-1">
        {spot && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-x-[-0.55em] z-10 rounded-[0.95em] border-2 border-aqua bg-aqua/[0.06] shadow-[0_0_0_0.35em_rgba(60,219,192,0.18)]"
            initial={false}
            animate={{ y: spot.y - 5, height: spot.h + 10 }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
            style={{ top: 0 }}
            data-testid="nav-spotlight"
          />
        )}
        {dashboard.nav.map((g) => (
          <div key={g.group} className="mb-[0.6em]">
            <p className="flex items-center justify-between px-[0.6em] py-[0.4em] text-[0.7em] font-semibold tracking-[0.1em] text-ui-muted">
              {g.group}
              <Icon name="chevronDown" className="size-[1.2em]" />
            </p>
            {g.items.map(([icon, label]) => {
              const on = label === active;
              return (
                <p
                  key={label}
                  data-nav={label}
                  className={`relative flex items-center gap-[0.7em] rounded-[0.7em] border px-[0.7em] py-[0.48em] text-[0.88em] transition-colors duration-300 ${
                    on ? "border-ui-line bg-ui-surface font-semibold shadow-[0_0.2em_0.5em_rgba(13,31,60,0.06)]" : "border-transparent text-ui-ink/75"
                  }`}
                >
                  <Icon name={icon} className="size-[1.15em]" />
                  {label}
                </p>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="rounded-[0.9em] border border-ui-line bg-ui-surface px-[0.9em] py-[0.7em]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[0.85em] font-medium">Live mode</p>
            <p className="text-[0.72em] text-ui-success">Enabled</p>
          </div>
          <span className="flex h-[1.4em] w-[2.5em] items-center justify-end rounded-full bg-ui-success px-[0.18em]">
            <span className="size-[1.05em] rounded-full bg-ui-surface" />
          </span>
        </div>
      </div>
      <div className="mt-[0.6em] flex items-center gap-[0.6em] rounded-[0.9em] border border-ui-line bg-ui-surface px-[0.7em] py-[0.6em]">
        <span className="inline-flex size-[2.1em] items-center justify-center rounded-full bg-deep text-[0.8em] font-semibold text-white">
          {dashboard.initials}
        </span>
        <span className="flex-1 text-[0.85em] font-medium">{dashboard.account}</span>
        <Icon name="logout" className="size-[1.1em] text-ui-muted" />
      </div>
    </aside>
  );
}

function TopBar({ notifications }: { notifications: number }) {
  return (
    <div className="flex items-center gap-[1em]">
      <div className="min-w-[9em]">
        <p className="text-[0.75em] text-ui-muted">General › Dashboard</p>
        <p className="text-[1.55em] leading-[1.2] font-semibold">Dashboard</p>
      </div>
      <span className="flex w-[17em] items-center gap-[0.6em] rounded-full border border-ui-line bg-ui-surface px-[1em] py-[0.55em] text-[0.85em] text-ui-muted">
        <Icon name="search" className="size-[1.1em]" /> Search pages...
      </span>
      <span className="flex-1" />
      <IconButton name="sun" />
      <span className="relative">
        <IconButton name="bell" />
        <AnimatePresence>
          {notifications > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 1.4, type: "spring", stiffness: 400, damping: 15 }}
              className="absolute -top-[0.35em] -right-[0.35em] inline-flex size-[1.3em] items-center justify-center rounded-full bg-deep text-[0.68em] font-semibold text-white"
            >
              {notifications}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span className="flex items-center gap-[0.6em]">
        <span className="inline-flex size-[2.4em] items-center justify-center rounded-full bg-deep text-[0.85em] font-semibold text-white">
          {dashboard.initials}
        </span>
        <span className="text-[0.92em] font-semibold">{dashboard.account}</span>
        <Icon name="chevronDown" className="size-[1em] text-ui-muted" />
      </span>
    </div>
  );
}

function FilterBar() {
  return (
    <div className="flex items-center gap-[0.7em] rounded-[1em] border border-ui-line bg-ui-surface px-[0.8em] py-[0.6em] text-[0.85em]">
      <span className="inline-flex items-center gap-[0.5em] rounded-full border border-ui-line px-[0.9em] py-[0.45em]">
        <Icon name="calendar" className="size-[1.1em] text-ui-muted" /> Select date range
        <Icon name="chevronDown" className="size-[1em] text-ui-muted" />
      </span>
      <span className="inline-flex rounded-full bg-ui-canvas p-[0.25em]">
        {dashboard.filters.map((f, i) => (
          <span key={f} className={`rounded-full px-[0.85em] py-[0.3em] ${i === 0 ? "bg-ui-surface font-semibold shadow-[0_0.1em_0.3em_rgba(13,31,60,0.1)]" : "text-ui-muted"}`}>
            {f}
          </span>
        ))}
      </span>
      <span className="inline-flex items-center gap-[1.4em] rounded-[0.6em] border border-ui-line px-[0.9em] py-[0.45em]">
        Day <Icon name="chevronDown" className="size-[1em] text-ui-muted" />
      </span>
      <span className="flex-1" />
      <span className="inline-flex items-center gap-[0.4em] text-ui-button">
        <Icon name="x" className="size-[1em]" /> Clear All Filter
      </span>
    </div>
  );
}

function Stat({ title, value, sub, live }: { title: string; value: number; sub: number; live: boolean }) {
  return (
    <div className="rounded-[1em] border border-ui-line bg-ui-surface px-[1.3em] py-[1.1em]">
      <p className="text-[0.95em] font-medium">{title}</p>
      <p className="tabular mt-[0.9em] text-[1.7em] font-semibold">
        <CountUp to={value} live={live} delay={1.0} />
      </p>
      <p className="tabular text-[0.82em] text-ui-muted">
        ETB <CountUp to={sub} decimals={2} live={live} delay={1.0} />
      </p>
    </div>
  );
}

/** Animates 0 → `to` when live; otherwise shows `to` at once. */
function CountUp({ to, decimals = 0, live, delay = 0 }: { to: number; decimals?: number; live: boolean; delay?: number }) {
  const [v, setV] = useState(live ? 0 : to);
  useEffect(() => {
    if (!live) {
      setV(to);
      return;
    }
    setV(0);
    const c = animateValue(0, to, { duration: 1.2, delay, ease: [0.22, 1, 0.36, 1], onUpdate: setV });
    return () => c.stop();
  }, [to, live, delay]);
  return <>{decimals ? money(v) : Math.round(v)}</>;
}

/* ── charts ───────────────────────────────────────────────────────────── */

const W = 1000;
const H = 200;

function TrendChart({ paid, paidAt, live }: { paid: boolean; paidAt: number | null; live: boolean }) {
  // Seven days ending on the day of the payment (or today).
  const days = useMemo(() => {
    const end = new Date(paidAt ?? Date.now());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(end);
      d.setDate(end.getDate() - (6 - i));
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    });
  }, [paidAt]);

  const max = payment.amount;
  const values = days.map((_, i) => (paid && i === days.length - 1 ? payment.amount : 0));
  const pts = values.map((v, i) => [(i / (values.length - 1)) * W, H - (v / max) * (H - 12)] as const);
  const line = pts.reduce((d, [x, y], i) => {
    if (i === 0) return `M${x},${y}`;
    const [px, py] = pts[i - 1];
    const mx = (px + x) / 2;
    return `${d} C${mx},${py} ${mx},${y} ${x},${y}`;
  }, "");
  const area = `${line} L${W},${H} L0,${H} Z`;
  const last = pts[pts.length - 1];
  const ticks = [100, 75, 50, 25, 0];

  return (
    <div className="rounded-[1em] border border-ui-line bg-ui-surface px-[1.3em] pt-[1em] pb-[0.8em]">
      <div className="flex items-center justify-between">
        <p className="text-[1.05em] font-semibold">Transaction Trends</p>
        <p className="flex items-center gap-[0.4em] text-[0.8em] text-ui-muted">
          <span className="size-[0.55em] rounded-full bg-anchor" /> Transactions
        </p>
      </div>
      <div className="mt-[0.7em] flex gap-[0.8em]">
        <div className="flex h-[17.4em] flex-col justify-between text-[0.72em] text-ui-muted">
          {ticks.map((t) => (
            <span key={t} className="tabular leading-none">
              {t} ETB
            </span>
          ))}
        </div>
        <div className="relative h-[12.5em] flex-1">
          {ticks.map((t, i) => (
            <span key={t} className="absolute right-0 left-0 h-px bg-ui-line" style={{ top: `${(i / (ticks.length - 1)) * 100}%` }} />
          ))}
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            {paid && (
              <motion.path
                d={area}
                className="fill-anchor/8"
                initial={live ? { opacity: 0 } : false}
                animate={{ opacity: 1 }}
                transition={{ delay: live ? 1.6 : 0, duration: 0.6 }}
              />
            )}
            <motion.path
              key={paid ? "paid" : "empty"}
              d={line}
              fill="none"
              className="stroke-anchor"
              strokeWidth={2.5}
              vectorEffect="non-scaling-stroke"
              initial={live ? { pathLength: 0 } : false}
              animate={{ pathLength: 1 }}
              transition={{ delay: live ? 0.6 : 0, duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          {paid && (
            <motion.span
              initial={live ? { scale: 0 } : false}
              animate={{ scale: 1 }}
              transition={{ delay: live ? 1.9 : 0, type: "spring", stiffness: 300, damping: 14 }}
              className="absolute size-[0.85em] -translate-x-1/2 -translate-y-1/2 rounded-full border-[0.2em] border-ui-surface bg-anchor shadow-[0_0_0_0.35em_rgba(0,60,125,0.15)]"
              style={{ left: `${(last[0] / W) * 100}%`, top: `${(last[1] / H) * 100}%` }}
            />
          )}
        </div>
      </div>
      <div className="mt-[0.5em] ml-[4.2em] flex justify-between text-[0.72em] text-ui-muted">
        {days.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
    </div>
  );
}

function SmallCard({ title, legend, children }: { title: string; legend?: [string, string][]; children: React.ReactNode }) {
  return (
    <div className="rounded-[1em] border border-ui-line bg-ui-surface px-[1.2em] py-[0.9em]">
      <div className="flex items-center justify-between">
        <p className="text-[0.98em] font-semibold">{title}</p>
        {legend && (
          <p className="flex gap-[0.8em] text-[0.72em] text-ui-muted">
            {legend.map(([cls, label]) => (
              <span key={label} className="flex items-center gap-[0.35em]">
                <span className={`size-[0.6em] rounded-full ${cls}`} /> {label}
              </span>
            ))}
          </p>
        )}
      </div>
      <div className="mt-[0.7em]">{children}</div>
    </div>
  );
}

function Bar({ label, value, pct, cls, live }: { label: string; value: string; pct: number; cls: string; live: boolean }) {
  return (
    <div className="mt-[0.45em] first:mt-0">
      <div className="flex justify-between text-[0.78em]">
        <span className="text-ui-muted">{label}</span>
        <span className="tabular font-medium">{value}</span>
      </div>
      <div className="mt-[0.3em] h-[0.5em] overflow-hidden rounded-full bg-ui-canvas">
        <motion.div
          className={`h-full origin-left rounded-full ${cls}`}
          initial={live ? { scaleX: 0 } : false}
          animate={{ scaleX: pct }}
          transition={{ delay: live ? 1.3 : 0, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}

function DepositVsWithdrawal({ amount, live }: { amount: number; live: boolean }) {
  return (
    <SmallCard title="Deposit vs Withdrawal" legend={[["bg-anchor", "Deposit"], ["bg-aqua", "Withdrawal"]]}>
      <Bar label="Deposit" value={`ETB ${money(amount)}`} pct={amount ? 1 : 0} cls="bg-anchor" live={live} />
      <Bar label="Withdrawal" value="ETB 0.00" pct={0} cls="bg-aqua" live={live} />
    </SmallCard>
  );
}

function SuccessVsFailed({ count, live }: { count: number; live: boolean }) {
  const r = 15.9;
  return (
    <SmallCard title="Successful vs Failed" legend={[["bg-anchor", "Successful"], ["bg-aqua", "Failed"]]}>
      <div className="flex items-center gap-[1em]">
        <svg viewBox="0 0 40 40" className="size-[3.6em] -rotate-90">
          <circle cx="20" cy="20" r={r} fill="none" strokeWidth="6" className="stroke-ui-canvas" />
          {count > 0 && (
            <motion.circle
              cx="20"
              cy="20"
              r={r}
              fill="none"
              strokeWidth="6"
              className="stroke-anchor"
              initial={live ? { pathLength: 0 } : false}
              animate={{ pathLength: 1 }}
              transition={{ delay: live ? 1.3 : 0, duration: 1 }}
            />
          )}
        </svg>
        <div className="text-[0.78em] leading-[1.6]">
          <p>
            <span className="tabular font-semibold">{count}</span> <span className="text-ui-muted">successful</span>
          </p>
          <p>
            <span className="tabular font-semibold">0</span> <span className="text-ui-muted">failed</span>
          </p>
        </div>
      </div>
    </SmallCard>
  );
}

function MethodDistribution({ method, live }: { method: string | null; live: boolean }) {
  return (
    <SmallCard title="Payment Method Distribution">
      {method ? (
        <Bar label={methodName(method)} value="100%" pct={1} cls="bg-anchor" live={live} />
      ) : (
        <p className="py-[0.6em] text-[0.8em] text-ui-muted">No payments yet</p>
      )}
    </SmallCard>
  );
}
