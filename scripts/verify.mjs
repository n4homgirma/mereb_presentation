#!/usr/bin/env node
/**
 * End-to-end check of the show. Run after `npm run build`:
 *   npm run verify
 * Starts its own server on a spare port, drives the deck with Playwright,
 * writes screenshots + a contact sheet to verify-output/.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "verify-output");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
if (!fs.existsSync(path.join(root, ".next", "BUILD_ID"))) {
  console.error("No build found. Run `npm run build` first.");
  process.exit(1);
}

const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? ` — ${detail}` : ""}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function freePort(p) {
  for (;; p++) {
    const ok = await new Promise((res) => {
      const s = net.createServer().once("error", () => res(false)).once("listening", () => s.close(() => res(true)));
      s.listen(p, "0.0.0.0");
    });
    if (ok) return p;
  }
}

const PORT = await freePort(7790);
const BASE = `http://localhost:${PORT}`;
let server;
async function startServer() {
  server = spawn(process.execPath, [nextBin, "start", "-H", "0.0.0.0", "-p", String(PORT)], {
    cwd: root,
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", PORT: String(PORT) },
    stdio: ["ignore", "pipe", "pipe"],
  });
  for (let i = 0; i < 80; i++) {
    try {
      const r = await fetch(`${BASE}/`);
      if (r.ok) return;
    } catch {}
    await sleep(250);
  }
  throw new Error("server did not start");
}
function stopServer() {
  return new Promise((res) => {
    if (!server || server.exitCode !== null || server.signalCode !== null) return res();
    server.once("exit", () => res());
    server.kill("SIGKILL");
  });
}

await startServer();

const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });

// ── network + console bookkeeping ──────────────────────────────────────
const consoleErrors = [];
const hydration = [];
const badResponses = [];
const external = [];
let phase = "walkthrough";

await context.route("**/*", (route) => {
  const u = new URL(route.request().url());
  if (!["localhost", "127.0.0.1"].includes(u.hostname)) {
    external.push(u.href);
    return route.abort();
  }
  return route.continue();
});

function watch(page, label) {
  page.on("console", (m) => {
    const t = m.text();
    if (/hydrat/i.test(t)) hydration.push(`${label}: ${t}`);
    if (m.type() === "error" && phase === "walkthrough") consoleErrors.push(`${label}: ${t}`);
  });
  page.on("pageerror", (e) => phase === "walkthrough" && consoleErrors.push(`${label} pageerror: ${e.message}`));
  page.on("response", (r) => {
    if (r.status() >= 400) badResponses.push(`${r.status()} ${r.url()}`);
  });
}

const screen = await context.newPage();
watch(screen, "screen");
await screen.goto(BASE, { waitUntil: "networkidle" });
await screen.waitForSelector('[data-testid="stage"]');
await screen.evaluate(() => document.fonts.ready);

const slideIndex = () => screen.locator('[data-testid="stage"]').getAttribute("data-slide").then(Number);
const phaseOf = () => screen.locator('[data-testid="stage"]').getAttribute("data-phase").catch(() => null);

// Measure text overflow / clipping inside the 1920×1080 stage.
async function layoutProblems() {
  return screen.evaluate(() => {
    const stage = document.querySelector('[data-testid="stage"]');
    const sr = stage.getBoundingClientRect();
    const problems = [];
    const all = stage.querySelectorAll("*");
    for (const el of all) {
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") continue;
      // the mirrored phone is a scrolled screen: its content is meant to be cropped
      if (el.closest('[data-testid="phone-mirror"]')) continue;
      // the merchant scene zooms a dashboard far past the stage on purpose
      if (el.closest('[data-scene="merchant"]')) continue;
      const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const name = `${el.tagName.toLowerCase()} "${(el.textContent || "").trim().slice(0, 40)}"`;
      if (hasText) {
        if (r.left < sr.left - 1 || r.right > sr.right + 1 || r.top < sr.top - 1 || r.bottom > sr.bottom + 1)
          problems.push(`outside stage: ${name}`);
        if (el.scrollWidth > el.clientWidth + 1 && cs.overflowX !== "visible") problems.push(`h-overflow: ${name}`);
        // text taller than its box: descenders would be cut by any clipping ancestor
        const range = document.createRange();
        range.selectNodeContents(el);
        const tr = range.getBoundingClientRect();
        let p = el;
        while (p && p !== stage) {
          const pcs = getComputedStyle(p);
          if (pcs.overflow !== "visible" || pcs.overflowY !== "visible") {
            const pr = p.getBoundingClientRect();
            if (tr.bottom > pr.bottom + 1 || tr.top < pr.top - 1) problems.push(`clipped: ${name}`);
          }
          p = p.parentElement;
        }
      }
    }
    return [...new Set(problems)];
  });
}

const shots = [];
async function shot(name, label) {
  const file = path.join(out, `${name}.png`);
  await screen.screenshot({ path: file });
  shots.push({ file, label });
}

// ── 1 + 2: walk every slide with the arrow keys ────────────────────────
await screen.keyboard.press("Home");
await sleep(1400);
// count the slides: → stops at the last one
for (let i = 0; i < 80; i++) await screen.keyboard.press("ArrowRight");
await sleep(600);
const slideCount = (await slideIndex()) + 1;
await screen.keyboard.press("Home");
await sleep(1400);
let walkOk = true;
const overflowReport = [];
const slideIds = [];
for (let i = 0; i < slideCount; i++) {
  // → until the slide changes: the payment slide has several screens of its own
  for (let n = 0; i > 0 && n < 8 && (await slideIndex()) === i - 1; n++) {
    await screen.keyboard.press("ArrowRight");
    await sleep(80);
  }
  await sleep(1900); // let entrance animations settle
  const idx = await slideIndex();
  if (idx !== i) walkOk = false;
  const id = await screen.locator('[data-testid="stage"]').getAttribute("data-slide-id");
  slideIds.push(id);
  const probs = await layoutProblems();
  if (probs.length) overflowReport.push(`${i + 1} ${id}: ${probs.join("; ")}`);
  await shot(`slide-${String(i + 1).padStart(2, "0")}`, `${i + 1} · ${id}`);
}
const DEMO = slideIds.indexOf("live-phone");
const CER = slideIds.indexOf("ceremony");
async function goTo(i) {
  await screen.keyboard.press("Home");
  for (let n = 0; n < i; n++) await screen.keyboard.press("ArrowRight");
}
check(`Arrow keys walk all ${slideCount} slides`, walkOk);
// title + agenda → about Mereb Pay → the status report → merchants → demo → finale → asks → thank you
const REPORT = ["stand-today", "gateway", "who-we-are", "purpose", "mereb", "journey-1", "journey-2", "documents", "partners", "team-ready", "challenges", "pilot"];
const inOrder = (ids) => ids.every((id, i) => slideIds.indexOf(id) >= 0 && (i === 0 || slideIds.indexOf(id) === slideIds.indexOf(ids[i - 1]) + 1));
check(
  "Running order: title, agenda, about, the report (with vision, mission, values and MEREB), merchants (intro + 12 features + outro), demo, finale, asks, thank you",
  slideIds[0] === "title" && slideIds[1] === "agenda" && slideIds[2] === "what-is" &&
    inOrder(["closing", ...REPORT, "merchants"]) &&
    slideIds.filter((id) => id.startsWith("feature-")).length === 12 &&
    slideIds.indexOf("merchants-out") === DEMO - 1 && DEMO === CER - 1 &&
    slideIds[CER + 1] === "asks" && slideIds[CER + 2] === "thank-you" && CER + 2 === slideCount - 1 &&
    !slideIds.includes("payment-success") && !slideIds.includes("receipt"),
  slideIds.join(" → "),
);
check("End jumps to the payment slide", await (async () => { await screen.keyboard.press("End"); await sleep(500); return (await slideIndex()) === DEMO; })());
await screen.keyboard.press("End");
await sleep(400);
for (let i = 0; i < 12; i++) await screen.keyboard.press("ArrowRight");
await sleep(600);
check("No text overflow or clipped descenders at 1920×1080", overflowReport.length === 0, overflowReport.join(" | "));

// Merchant section: Login is clicked on the way in, then the spotlight follows each slide
{
  const MER = slideIds.indexOf("merchants");
  await goTo(MER);
  await sleep(1500);
  const scene = screen.locator('[data-scene="merchant"]');
  const introStep = await scene.getAttribute("data-step").catch(() => null);
  await screen.keyboard.press("ArrowRight");
  await sleep(500);
  const sawCursor = (await screen.locator('[data-testid="cursor"]').count()) === 1;
  await sleep(2800);
  const first = { step: await scene.getAttribute("data-step"), focus: await scene.getAttribute("data-focus") };
  await shot("merchant-zoomed", `${MER + 2} · merchant dashboard (zoomed)`);
  await screen.keyboard.press("ArrowRight");
  await sleep(1500);
  const second = await scene.getAttribute("data-focus");
  check(
    "Merchants: cursor clicks Login, the dashboard zooms in, the spotlight follows the slides",
    introStep === "intro" && sawCursor && first.step === "zoomed" && first.focus === "Dashboard" && second === "Notifications",
    `intro=${introStep} cursor=${sawCursor} first=${first.step}/${first.focus} next=${second}`,
  );
  // outro → demo: back out to MacBook + iPhone, the cursor taps "Open checkout",
  // the MacBook fades and the phone moves left, straight on the checkout (no QR)
  const OUT = slideIds.indexOf("merchants-out");
  await goTo(OUT);
  await sleep(1800);
  const outStep = await scene.getAttribute("data-step").catch(() => null);
  const tapLabel = (await screen.locator('[data-testid="merchant-phone"]').innerText().catch(() => "")).includes("Open checkout");
  await shot("merchant-outro", `${OUT + 1} · merchants outro (Open checkout)`);
  await screen.keyboard.press("ArrowRight");
  await sleep(900);
  const sawPhoneCursor = (await screen.locator('[data-testid="phone-cursor"]').count()) === 1;
  await shot("demo-click", `${OUT + 2} · the cursor clicks Open checkout`);
  await sleep(3000);
  const camera = {
    qr: await screen.locator('[data-testid="pair-qr"]').count(),
    view: await screen.locator('[data-testid="phone-mirror"]').getAttribute("data-view").catch(() => null),
    spot: await screen.locator('[data-testid="merchant-phone"]').getAttribute("data-spot"),
    cursor: await screen.locator('[data-testid="phone-cursor"]').count(),
    step: await scene.getAttribute("data-step").catch(() => "unmounted"),
    chrome: await screen.locator("text=Paying with telebirr").count(),
  };
  await shot("demo-checkout", `${OUT + 2} · the phone, straight on the checkout`);
  check(
    "Outro: back out with \"Open checkout\" on the phone; the cursor clicks it and the phone goes straight to the checkout, narrated (no QR)",
    outStep === "outro" && tapLabel && sawPhoneCursor && camera.qr === 0 && camera.view === "checkout" && camera.spot === "left" && camera.cursor === 0 && camera.step === "live" && camera.chrome === 1,
    `outro=${outStep} label=${tapLabel} cursor=${sawPhoneCursor} qr=${camera.qr} view=${camera.view} spot=${camera.spot} cursorAfter=${camera.cursor} step=${camera.step} chrome=${camera.chrome}`,
  );
  // back to the last slide for the next check
  await screen.keyboard.press("End");
  for (let i = 0; i < 12; i++) await screen.keyboard.press("ArrowRight");
  await sleep(600);
}

// ArrowLeft goes back too
await screen.keyboard.press("ArrowLeft");
await sleep(300);
check("ArrowLeft goes back", (await slideIndex()) === slideCount - 2);

// The payment slide, screen by screen: each → shows the next one
await screen.keyboard.press("Home");
await sleep(400);
await screen.keyboard.press("End");
await sleep(1900);
const mirror = screen.locator('[data-testid="phone-mirror"]');
const look = async () => ({
  view: await mirror.getAttribute("data-view").catch(() => null),
  method: await mirror.getAttribute("data-method").catch(() => null),
  digits: await screen.locator('[data-testid="number-slots"]').getAttribute("data-digits").catch(() => null),
  title: await screen.locator('[data-testid="live-narration"] h2').last().innerText().catch(() => ""),
  phase: await phaseOf(),
});
const seen = [];
const wants = [
  ["checkout", { view: "checkout", method: "", digits: "0", title: "Choosing how to pay" }, 0],
  ["telebirr", { view: "checkout", method: "telebirr", digits: "0", title: "telebirr is chosen" }, 1600],
  ["number", { view: "checkout", method: "telebirr", digits: "9", title: "Entering the phone number" }, 3800],
  ["pay", { view: "checkout", method: "telebirr", digits: "9", title: "Ready to pay" }, 1400],
  ["pin", { view: "pin", title: "Confirming with a PIN" }, 3800],
  ["success", { view: "success", phase: "approved", title: "Payment successful" }, 5200],
];
const payProbs = [];
for (const [name, want, wait] of wants) {
  if (wait) await screen.keyboard.press("ArrowRight");
  await sleep(wait);
  const got = await look();
  const ok = (await slideIndex()) === DEMO && Object.entries(want).every(([k, v]) => got[k] === v);
  seen.push(`${name}:${ok ? "ok" : JSON.stringify(got)}`);
  payProbs.push(...(await layoutProblems()).map((p) => `${name} ${p}`));
  await shot(`payment-${seen.length}-${name}`, `${DEMO + 1} · ${name}`);
}
check("Payment slide: checkout → telebirr → number → pay → PIN → success, one → each", seen.every((x) => x.endsWith(":ok")), seen.join(" "));
check("Payment screens: no overflow", payProbs.length === 0, payProbs.join("; "));

// Space again → the finale: "Mereb Pay is now live" + the transaction record
await screen.keyboard.press("Space");
await sleep(4200);
const liveText = await screen.locator('[data-testid="now-live"]').innerText().catch(() => "");
const receiptText = await screen.locator('[data-testid="receipt"]').innerText().catch(() => "");
check(
  "Space after paying opens the finale with the transaction record",
  (await slideIndex()) === CER && /Mereb Pay is now live/.test(liveText) && /#000001/.test(receiptText) && /ETB 100\.00/.test(receiptText),
  `slide=${await slideIndex()} "${liveText}"`,
);
const approvedProbs = await layoutProblems();
check("Finale screen: no overflow", approvedProbs.length === 0, approvedProbs.join("; "));
await shot("ceremony-approved", `${CER + 1} · Mereb Pay is now live`);

// ── 3: reload, going back, reset, /ceremony ────────────────────────────
await screen.reload({ waitUntil: "networkidle" });
await screen.waitForSelector('[data-testid="now-live"]', { timeout: 5000 }).catch(() => {});
await sleep(600);
check("Reload stays on the finale, still live", (await slideIndex()) === CER && (await phaseOf()) === "approved", `slide=${await slideIndex()} phase=${await phaseOf()}`);

await screen.keyboard.press("ArrowLeft");
await sleep(1500);
const backView = await screen.locator('[data-testid="phone-mirror"]').getAttribute("data-view").catch(() => null);
check("← from the finale returns to Payment successful", (await slideIndex()) === DEMO && (await phaseOf()) === "approved" && backView === "success", `phase=${await phaseOf()} phone=${backView}`);
await screen.keyboard.press("ArrowLeft");
await sleep(1200);
const pinAgain = await screen.locator('[data-testid="phone-mirror"]').getAttribute("data-view").catch(() => null);
check("← again steps back to the PIN screen", (await slideIndex()) === DEMO && (await phaseOf()) === "standby" && pinAgain === "pin", `phone=${pinAgain}`);

await screen.keyboard.press("r");
await sleep(800);
check("R returns to the first slide on standby", (await slideIndex()) === 0 && (await phaseOf()) === "standby");

const cer = await context.newPage();
watch(cer, "ceremony-route");
await cer.goto(`${BASE}/ceremony`, { waitUntil: "networkidle" });
const cerPhase = () => cer.locator('[data-testid="ceremony"]').getAttribute("data-phase");
const cerBefore = await cerPhase();
await cer.keyboard.press("Space");
await sleep(3500);
check("/ceremony waits on standby, and Space brings up the finale", cerBefore === "standby" && (await cerPhase()) === "approved", `${cerBefore}→${await cerPhase()}`);
await cer.close();

check("The remote and its API are gone (404)", (await Promise.all(["/remote", "/api/config", "/api/control", "/api/events"].map(async (u) => (await fetch(BASE + u)).status))).every((c) => c === 404));

// ── 4: console ─────────────────────────────────────────────────────────
check("Zero console errors across the walkthrough", consoleErrors.length === 0, consoleErrors.slice(0, 5).join(" | "));
check("Zero hydration mismatches", hydration.length === 0, hydration.slice(0, 3).join(" | "));

// ── 7: offline — nothing external, nothing 404s, deck keeps working ───
check("No request ever leaves localhost", external.length === 0, external.slice(0, 5).join(", "));
check("Nothing 404s (no 4xx/5xx responses)", badResponses.length === 0, badResponses.slice(0, 5).join(", "));

// ── 6: kill the server mid-deck ────────────────────────────────────────
phase = "offline-tests";
await screen.keyboard.press("Home");
await sleep(600);
await screen.keyboard.press("ArrowRight");
await screen.keyboard.press("ArrowRight");
await sleep(600);
await stopServer();
await context.setOffline(true); // also prove nothing more needs to load
await sleep(1500);
await screen.keyboard.press("ArrowRight");
await sleep(400);
const s3 = await slideIndex();
await screen.keyboard.press("End");
await sleep(800);
for (let i = 0; i < 5; i++) await screen.keyboard.press("Space");
await sleep(4500);
const offPhase = await phaseOf();
await shot("offline-approved", "server killed · keyboard only");
check(
  "Server killed mid-deck: keyboard still drives it to APPROVED",
  s3 === 3 && offPhase === "approved",
  `slide=${s3} phase=${offPhase}`,
);

await context.setOffline(false);

// ── contact sheet ──────────────────────────────────────────────────────
const sheet = await context.newPage();
const tiles = shots
  .map(
    (s) =>
      `<figure><img src="data:image/png;base64,${fs.readFileSync(s.file).toString("base64")}"/><figcaption>${s.label}</figcaption></figure>`,
  )
  .join("");
await sheet.setViewportSize({ width: 2400, height: 1000 });
await sheet.setContent(
  `<style>body{margin:0;background:#0b0f14;font:600 22px system-ui;color:#ccc;padding:24px}
   main{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
   figure{margin:0}img{width:100%;display:block;border:1px solid #333}
   figcaption{padding:8px 2px}</style><main>${tiles}</main>`,
);
await sheet.screenshot({ path: path.join(out, "contact-sheet.png"), fullPage: true });

await browser.close();
await stopServer();

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed. Screenshots: verify-output/`);
process.exit(failed.length ? 1 : 0);
