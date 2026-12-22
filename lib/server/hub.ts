import "server-only";
import os from "node:os";
import { randomUUID } from "node:crypto";
import { PHONE_ORIGIN, type Broadcast, type ControlBody, type PhoneMirror, type ShowState } from "@/lib/show/types";

type Subscriber = (chunk: string) => void;

interface Hub {
  state: ShowState;
  subscribers: Set<Subscriber>;
}

// globalThis, not a plain module variable: Next may load route modules in
// separate bundles, and every route must see the same show.
const g = globalThis as unknown as { __merebHub?: Hub };

export function hub(): Hub {
  if (!g.__merebHub) {
    g.__merebHub = {
      state: {
        slide: 0,
        phase: "standby",
        paidAt: null,
        method: null,
        rev: 0,
        count: 10,
        ceremonyIndex: 9,
        demoIndex: 9,
        bootId: randomUUID(),
        phone: null,
      },
      subscribers: new Set(),
    };
  }
  return g.__merebHub;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

function cleanMethod(m: unknown): string | null {
  return typeof m === "string" && m.trim() ? m.trim().slice(0, 40) : null;
}

const PHONE_LOCKED = new Set(["next", "prev", "goto", "pay", "reset", "complete", "mirror"]);

/**
 * Once a phone has paired (scanned the QR), it is the only phone allowed to
 * drive the show. Another phone that scanned the projected code gets a polite
 * refusal. The laptop (keyboard) is never locked out; it frees the lock with R.
 * Returns an error message, or null when the action may run.
 */
export function refuse(body: ControlBody): string | null {
  const phone = hub().state.phone;
  const fromPhone = body.origin === PHONE_ORIGIN;
  if (body.action === "unpair" && fromPhone) return "Only the laptop can unpair.";
  if (!fromPhone) return null;
  if (body.action === "pair") {
    if (!body.phoneId) return "Missing phone id.";
    return phone && phone.id !== body.phoneId ? "taken" : null;
  }
  if (body.action === "mirror") return phone && phone.id === body.phoneId ? null : "unpaired";
  if (PHONE_LOCKED.has(body.action) && phone && phone.id !== body.phoneId) return "taken";
  return null;
}

const VIEWS = new Set(["checkout", "pin", "processing", "success", "receipt"]);
const num = (v: unknown, lo: number, hi: number) => (typeof v === "number" && Number.isFinite(v) ? clamp(v, lo, hi) : undefined);

/** Apply an action. Returns true if anything changed. */
export function applyControl(body: ControlBody): boolean {
  const h = hub();
  const s = { ...h.state };
  const last = Math.max(0, s.count - 1);
  const ceremony = s.ceremonyIndex >= 0 ? s.ceremonyIndex : last;

  switch (body.action) {
    case "next":
      s.slide = clamp(s.slide + 1, 0, last);
      break;
    case "prev":
    case "goto": {
      const to = body.action === "prev" ? s.slide - 1 : Math.round(body.index ?? 0);
      const from = s.slide;
      s.slide = clamp(to, 0, last);
      // Going back from a finished payment to the demo or earlier starts the
      // payment over: the phone returns to its checkout page.
      if (s.slide < from && s.slide < ceremony && s.phase === "paid") {
        s.phase = "standby";
        s.paidAt = null;
        s.method = null;
      }
      break;
    }
    case "pay":
      // PAY works from ANY slide: jump to the live demo and fire there.
      // A second press only re-centres.
      s.slide = s.demoIndex >= 0 ? s.demoIndex : ceremony;
      if (s.phase !== "paid") {
        s.phase = "paid";
        s.paidAt = Date.now();
        s.method = cleanMethod(body.method) ?? "telebirr";
      }
      break;
    case "complete":
      // Skip on the finale's standby: approve right there, no demo payment.
      if (s.slide === ceremony && s.phase !== "paid") {
        s.phase = "paid";
        s.paidAt = Date.now();
        s.method = cleanMethod(body.method) ?? "telebirr";
      }
      break;
    case "reset":
      // Reset starts the whole show over, from the first slide.
      s.slide = 0;
      s.phase = "standby";
      s.paidAt = null;
      s.method = null;
      break;
    case "pair": {
      const id = String(body.phoneId).slice(0, 64);
      if (s.phone?.id === id && s.phone.bootId === s.bootId) break;
      const fresh: PhoneMirror = {
        id,
        pairedAt: Date.now(),
        bootId: s.bootId,
        view: "checkout",
        tab: "wallets",
        method: "telebirr",
        picked: false,
        digits: 0,
        number: "",
        pin: 0,
        scroll: 0,
      };
      s.phone = fresh;
      break;
    }
    case "mirror": {
      if (!s.phone) break;
      const m = body.mirror ?? {};
      const p = { ...s.phone };
      if (typeof m.view === "string" && VIEWS.has(m.view)) p.view = m.view;
      if (m.tab === "wallets" || m.tab === "banks") p.tab = m.tab;
      const method = cleanMethod(m.method);
      if (method) p.method = method;
      if (typeof m.picked === "boolean") p.picked = m.picked;
      p.digits = Math.round(num(m.digits, 0, 15) ?? p.digits);
      if (typeof m.number === "string") p.number = m.number.replace(/[^\d ]/g, "").slice(0, 14);
      p.pin = Math.round(num(m.pin, 0, 8) ?? p.pin ?? 0);
      p.scroll = num(m.scroll, 0, 1) ?? p.scroll;
      s.phone = p;
      break;
    }
    case "unpair":
      s.phone = null;
      break;
    case "sync": {
      const p = body.state ?? {};
      if (typeof p.count === "number" && p.count > 0) s.count = Math.round(p.count);
      if (typeof p.ceremonyIndex === "number") s.ceremonyIndex = Math.round(p.ceremonyIndex);
      if (typeof p.demoIndex === "number") s.demoIndex = Math.round(p.demoIndex);
      if (typeof p.slide === "number") s.slide = clamp(Math.round(p.slide), 0, Math.max(0, s.count - 1));
      if (p.phase === "standby" || p.phase === "armed" || p.phase === "paid") s.phase = p.phase;
      if (p.paidAt !== undefined) s.paidAt = p.paidAt;
      if (p.method !== undefined) s.method = cleanMethod(p.method);
      if (s.phase !== "paid") {
        s.paidAt = null;
        s.method = null;
      }
      break;
    }
  }

  // The deck's finale has no "awaiting" screen: moving onto it is always
  // "Mereb Pay is now live", with or without the demo payment.
  if ((body.action === "next" || body.action === "goto") && s.slide === ceremony && s.slide !== h.state.slide && s.phase !== "paid") {
    s.phase = "paid";
    s.paidAt = Date.now();
    s.method = cleanMethod(body.method) ?? "telebirr";
  }

  const changed =
    s.slide !== h.state.slide ||
    s.phase !== h.state.phase ||
    s.paidAt !== h.state.paidAt ||
    s.method !== h.state.method ||
    s.count !== h.state.count ||
    s.ceremonyIndex !== h.state.ceremonyIndex ||
    s.demoIndex !== h.state.demoIndex ||
    JSON.stringify(s.phone) !== JSON.stringify(h.state.phone);

  if (changed) {
    s.rev = h.state.rev + 1;
    h.state = s;
  }
  return changed;
}

export function sseMessage(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

export function broadcast(origin: string | null) {
  const h = hub();
  const msg: Broadcast = { state: h.state, origin };
  const chunk = sseMessage("state", msg);
  for (const send of h.subscribers) send(chunk);
}

/** Every non-internal IPv4 address, private ranges first. */
export function lanAddresses(): string[] {
  const out: string[] = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list ?? []) {
      if (a.family !== "IPv4" || a.internal) continue;
      if (a.address.startsWith("169.254.")) continue; // link-local, unreachable
      out.push(a.address);
    }
  }
  const rank = (ip: string) =>
    ip.startsWith("192.168.") ? 0 : ip.startsWith("10.") ? 1 : ip.startsWith("172.") ? 2 : 3;
  return [...new Set(out)].sort((a, b) => rank(a) - rank(b));
}

export function resolvePort(hostHeader?: string | null): number {
  const fromHost = hostHeader?.match(/:(\d+)$/)?.[1];
  return Number(fromHost || process.env.PORT || 3000);
}

/** True for a real domain (e.g. a Vercel deploy), false for localhost, a .local name or a bare IP. */
function isPublicHost(hostname: string): boolean {
  if (!hostname || hostname === "localhost" || hostname.endsWith(".local")) return false;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) || hostname.includes(":") || hostname.startsWith("[")) return false;
  return hostname.includes(".");
}

/**
 * Where the phone should open the remote. Opened by a public domain (a
 * hosted deploy such as Vercel), the phone uses that same domain: the server
 * has no LAN address there. Opened locally, it uses this laptop's LAN address.
 */
export function remoteUrls(port: number, host?: string | null, proto?: string | null): string[] {
  const hostname = host?.split(":")[0] ?? "";
  if (host && isPublicHost(hostname)) {
    const scheme = proto?.split(",")[0]?.trim() || "https";
    return [`${scheme}://${host}/remote`];
  }
  return lanAddresses().map((ip) => `http://${ip}:${port}/remote`);
}
