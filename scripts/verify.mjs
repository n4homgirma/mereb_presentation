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
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", MEREB_LAUNCHER: "1", PORT: String(PORT) },
    stdio: ["ignore", "pipe", "pipe"],
  });
  for (let i = 0; i < 80; i++) {
    try {
      const r = await fetch(`${BASE}/api/config`);
      if (r.ok) return;
    } catch {}
    await sleep(250);
  }
  throw new Error("server did not start");
}
function stopServer() {
  return new Promise((res) => {
    if (!server || server.exitCode !== null) return res();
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
await screen.goto(BASE, { waitUntil: "networkidle" }).catch(() => {}); // SSE keeps the network busy
await screen.waitForSelector('[data-testid="stage"]');
await screen.waitForFunction(() => document.querySelector('[data-testid="link-status"]')?.getAttribute("data-status") === "live");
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
const { count: slideCount, ceremonyIndex: CER } = await screen.evaluate(async () => (await (await fetch("/api/config")).json()).state);
let walkOk = true;
const overflowReport = [];
const slideIds = [];
for (let i = 0; i < slideCount; i++) {
  if (i > 0) await screen.keyboard.press("ArrowRight");
  await sleep(1900); // let entrance animations settle
  // On the demo, the first → skips the scan QR (the checkout shows); the next one moves on.
  if (i > 0 && slideIds[i - 1] === "live-phone" && (await slideIndex()) === i - 1) {
    await screen.keyboard.press("ArrowRight");
    await sleep(1900);
  }
  const idx = await slideIndex();
  if (idx !== i) walkOk = false;
  const id = await screen.locator('[data-testid="stage"]').getAttribute("data-slide-id");
  slideIds.push(id);
  const probs = await layoutProblems();
  if (probs.length) overflowReport.push(`${i + 1} ${id}: ${probs.join("; ")}`);
  await shot(`slide-${String(i + 1).padStart(2, "0")}`, `${i + 1} · ${id}`);
}
const DEMO = slideIds.indexOf("live-phone");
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
check("End jumps to the live demo", await (async () => { await screen.keyboard.press("End"); await sleep(500); return (await slideIndex()) === DEMO; })());
await screen.keyboard.press("End");
await sleep(400);
for (let i = 0; i < slideCount; i++) await screen.keyboard.press("ArrowRight");
await sleep(600);
check("No text overflow or clipped descenders at 1920×1080", overflowReport.length === 0, overflowReport.join(" | "));

// Merchant section: Login is clicked on the way in, then the spotlight follows each slide
{
  const MER = slideIds.indexOf("merchants");
  await fetch(`${BASE}/api/control`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "goto", index: MER }) });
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
  await fetch(`${BASE}/api/control`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "goto", index: OUT }) });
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
    chrome: await screen.locator("text=Live demo").count(),
  };
  await shot("demo-checkout", `${OUT + 2} · the phone, straight on the checkout`);
  check(
    "Outro: back out with \"Open checkout\" on the phone; the cursor clicks it and the phone goes straight to the checkout, narrated (no QR)",
    outStep === "outro" && tapLabel && sawPhoneCursor && camera.qr === 0 && camera.view === "checkout" && camera.spot === "left" && camera.cursor === 0 && camera.step === "live" && camera.chrome === 1,
    `outro=${outStep} label=${tapLabel} cursor=${sawPhoneCursor} qr=${camera.qr} view=${camera.view} spot=${camera.spot} cursorAfter=${camera.cursor} step=${camera.step} chrome=${camera.chrome}`,
  );
  // back to the last slide for the next check
  await screen.keyboard.press("End");
  for (let i = 0; i < slideCount; i++) await screen.keyboard.press("ArrowRight");
  await sleep(600);
}

// ArrowLeft goes back too
await screen.keyboard.press("ArrowLeft");
await sleep(300);
check("ArrowLeft goes back", (await slideIndex()) === slideCount - 2);

// No QR: the demo opens straight on the checkout; → opens the finale,
// which has no "awaiting" screen: it is always "now live".
await screen.keyboard.press("End");
await sleep(1500);
const skippedTo = {
  slide: await slideIndex(),
  view: await screen.locator('[data-testid="phone-mirror"]').getAttribute("data-view").catch(() => null),
  qr: await screen.locator('[data-testid="pair-qr"]').count(),
};
await screen.keyboard.press("ArrowRight");
await sleep(2500);
check(
  "Demo: opens straight on the checkout (no QR); → opens the finale straight on \"now live\" (no awaiting screen)",
  skippedTo.slide === DEMO && skippedTo.view === "checkout" && skippedTo.qr === 0 &&
    (await slideIndex()) === CER && (await phaseOf()) === "approved" && (await screen.locator('[data-testid="now-live"]').count()) === 1,
  `skip=${skippedTo.slide}/${skippedTo.view} slide=${await slideIndex()} phase=${await phaseOf()}`,
);

// Keyboard only: End → Space pays ON the demo slide (confetti there, no jump)
await screen.keyboard.press("Home");
await sleep(600);
await screen.keyboard.press("End");
await sleep(1200);
await screen.keyboard.press("Space");
await sleep(1300);
const midPhase = await phaseOf();
const midSlide = await slideIndex();
await sleep(3600);
const finalPhase = await phaseOf();
const stayed = await slideIndex();
const standInView = await screen.locator('[data-testid="phone-mirror"]').getAttribute("data-view").catch(() => null);
check(
  "End → Space pays on the demo slide and stays there (stand-in phone shows success)",
  midSlide === DEMO && midPhase === "processing" && finalPhase === "approved" && stayed === DEMO && standInView === "success",
  `slide=${midSlide}→${stayed} ${midPhase}→${finalPhase} phone=${standInView}`,
);
await shot(`slide-${String(DEMO + 1).padStart(2, "0")}-paid`, `${DEMO + 1} · demo (paid)`);

// Space again → the finale: "Mereb Pay is now live" + the first transaction card
await screen.keyboard.press("Space");
await sleep(4200);
const liveText = await screen.locator('[data-testid="now-live"]').innerText().catch(() => "");
const receiptText = await screen.locator('[data-testid="receipt"]').innerText().catch(() => "");
check(
  "Space after paying opens the finale with the first transaction card",
  (await slideIndex()) === CER && /Mereb Pay is now live/.test(liveText) && /#000001/.test(receiptText) && /ETB 100\.00/.test(receiptText),
  `slide=${await slideIndex()} "${liveText}"`,
);
const approvedProbs = await layoutProblems();
check("Finale screen: no overflow", approvedProbs.length === 0, approvedProbs.join("; "));
await shot("ceremony-approved", `${CER + 1} · Mereb Pay is now live`);

// ── 3: phone remote: slide view, then PAY on the demo ─────────────────────────
await screen.keyboard.press("r");
await sleep(500);
await screen.keyboard.press("Home");
await sleep(1200);
const phoneCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const phone = await phoneCtx.newPage();
watch(phone, "phone");
await phone.goto(`${BASE}/remote`);
await phone.waitForFunction(() => document.querySelector('[data-testid="remote-status"]')?.getAttribute("data-status") === "online");
await phone.screenshot({ path: path.join(out, "remote.png"), fullPage: true });
const before = await slideIndex();
// phone navigation
await phone.locator('[data-testid="next"]').tap();
await sleep(700);
const afterNext = await slideIndex();
await phone.locator('[data-testid="prev"]').tap();
await sleep(700);
check("Phone ← / → drive the screen", afterNext === before + 1 && (await slideIndex()) === before);
// Skip: on to the next section (title → about → the report → the merchant section)
{
  const skips = [];
  for (let i = 0; i < 3; i++) {
    await phone.locator('[data-testid="skip"]').tap();
    await sleep(800);
    skips.push(slideIds[await slideIndex()]);
  }
  const noArm = (await phone.locator('[data-testid="arm"]').count()) === 0;
  const resetLabel = (await phone.locator('[data-testid="reset"]').innerText()).trim();
  check(
    "Phone Skip jumps by section (title → about → report → merchants); no Arm button; Reset is labelled Reset",
    skips.join(",") === "what-is,stand-today,merchants" && noArm && resetLabel.toLowerCase() === "reset",
    `skips=${skips.join(" → ")} arm=${!noArm} reset="${resetLabel}"`,
  );
  await screen.keyboard.press("Home");
  await sleep(700);
}

// Off the demo the phone shows the slide on screen; the checkout appears only on the demo.
{
  const mode0 = await phone.locator('[data-testid="remote"]').getAttribute("data-mode");
  const previewId = await phone.locator('[data-testid="slide-preview"]').getAttribute("data-slide-id");
  const noCheckout = (await phone.getByRole("button", { name: "Banks" }).count()) === 0;
  await screen.keyboard.press("End");
  await sleep(1200);
  const mode1 = await phone.locator('[data-testid="remote"]').getAttribute("data-mode");
  const hasCheckout = (await phone.getByRole("button", { name: "Banks" }).count()) === 1;
  check(
    "Phone shows the current slide off the demo, and the checkout on the demo",
    mode0 === "slide" && previewId === slideIds[0] && noCheckout && mode1 === "checkout" && hasCheckout,
    `mode ${mode0}→${mode1} preview=${previewId} checkout ${!noCheckout}→${hasCheckout}`,
  );
}

await phone.getByRole("button", { name: "Banks" }).tap();
await phone.getByRole("button", { name: "Dashen Bank" }).tap();
await phone.locator('[data-testid="pay"]').tap();
await sleep(400);
const pinShown = await phone.locator('[data-testid="pin-screen"]').isVisible();
const stillStandby = (await phaseOf()) === "standby";
for (const d of ["1", "2", "3", "4"]) await phone.getByRole("button", { name: d, exact: true }).tap();
await phone.locator('[data-testid="confirm-pin"]').tap();
await sleep(900);
check("Pay opens the PIN screen; nothing fires until its Pay", pinShown && stillStandby);
const methodSeen = (await (await fetch(`${BASE}/api/config`)).json()).state.method;
const jumped = await slideIndex();
const p1 = await phaseOf();
// After a press the button is disabled and gives way to "processing": it cannot fire twice.
const payDisabled = (await phone.locator('[data-testid="pay"]').count()) === 0 ||
  (await phone.locator('[data-testid="pay"]').isDisabled({ timeout: 500 }).catch(() => true));
// double tap during cooldown must not re-fire
await phone.locator('[data-testid="confirm-pin"]').tap({ force: true, timeout: 500 }).catch(() => {});
await sleep(4200);
const p2 = await phaseOf();
check(
  "Phone PAY on the demo fires the payment there",
  jumped === DEMO && p1 === "processing" && p2 === "approved" && (await slideIndex()) === DEMO,
  `at=${jumped} ${p1}→${p2}`,
);
check("Pay cannot fire twice (disabled, then replaced by processing)", payDisabled);
check("The method picked on the phone reaches the screen", methodSeen === "dashen-bank", `method=${methodSeen}`);
await phone.screenshot({ path: path.join(out, "remote-after-pay.png"), fullPage: true });
check("Phone shows Payment successful after paying", await phone.locator('[data-testid="success-card"]').isVisible());
await phone.locator('[data-testid="view-receipt"]').tap();
await sleep(800);
await phone.locator('[data-testid="done"]').scrollIntoViewIfNeeded();
await phone.locator('[data-testid="done"]').tap();
await sleep(1500);
check(
  "Done on the phone's receipt opens the finale",
  (await slideIndex()) === CER && (await screen.locator('[data-testid="now-live"]').count()) === 1,
  `slide=${await slideIndex()}`,
);

// /ceremony on its own
const cer = await context.newPage();
watch(cer, "ceremony-route");
await cer.goto(`${BASE}/ceremony`);
await cer.waitForSelector('[data-testid="ceremony"]');
await sleep(3500); // a second screen joining just after PAY replays processing, then lands on approved
check("/ceremony mirrors the approved state", (await cer.locator('[data-testid="ceremony"]').getAttribute("data-phase")) === "approved");
await cer.close();

// going back after the payment starts it over: the phone is on a fresh checkout
await phone.locator('[data-testid="prev"]').tap();
await sleep(1500);
const backView = await phone.locator('[data-testid="pay"]').count();
check(
  "Going back from the finale after paying resets the payment (screen standby, phone back on checkout)",
  (await slideIndex()) === DEMO && (await phaseOf()) === "standby" && backView === 1,
  `slide=${await slideIndex()} phase=${await phaseOf()} checkout=${backView}`,
);

// reset from the phone (hold)
await phone.locator('[data-testid="reset"]').dispatchEvent("pointerdown");
await sleep(1200);
await phone.locator('[data-testid="reset"]').dispatchEvent("pointerup");
await sleep(600);
check("Phone hold-to-reset returns the screen to standby on the first slide", (await phaseOf()) === "standby" && (await slideIndex()) === 0, `slide=${await slideIndex()}`);
await phoneCtx.close();

// ── 3b: the live-phone slide — the phone pairs itself, mirror, lock ────
const LIVE = slideIds.indexOf("live-phone");
const cfgNow = async () => (await (await fetch(`${BASE}/api/config`)).json()).state;
await screen.keyboard.press("r");
await sleep(500);
await screen.keyboard.press("End");
await sleep(1800);
const liveQr = await screen.locator('[data-testid="pair-qr"]').count();
const liveView = await screen.locator('[data-testid="phone-mirror"]').getAttribute("data-view").catch(() => null);
check("Live-phone slide sits right before the finale and shows the checkout, no QR", LIVE === CER - 1 && (await slideIndex()) === LIVE && liveQr === 0 && liveView === "checkout", `qr=${liveQr} view=${liveView}`);
const mkPhone = async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage();
  watch(pg, "phone");
  return { ctx, pg };
};
const presenter = await mkPhone();
await presenter.pg.goto(`${BASE}/remote`);
await screen.waitForSelector('[data-testid="phone-mirror"]', { timeout: 6000 }).catch(() => {});
await sleep(2200);
check("On the demo, the presenter's phone pairs itself (no scan) and the screen mirrors it", (await screen.locator('[data-testid="live-phone"]').getAttribute("data-paired")) === "yes" && (await presenter.pg.locator('[data-testid="remote-status"]').getAttribute("data-paired")) === "yes");
await presenter.pg.getByRole("button", { name: "Banks" }).tap();
await presenter.pg.getByRole("button", { name: "Dashen Bank" }).tap();
await presenter.pg.locator('[data-testid="phone-number"]').fill("911 734 586");
await sleep(1200);
const mirrorMethod = await screen.locator('[data-testid="phone-mirror"]').getAttribute("data-method");
const stepNow = await screen.locator('[data-testid="live-steps"]').getAttribute("data-active");
check("The screen mirrors the phone's choices and narrates the step", mirrorMethod === "dashen-bank" && stepNow === "4", `method=${mirrorMethod} step=${stepNow}`);
{
  // look at what is rendered (not asset file names, whose hashes can contain any digits)
  const shown = (await screen.locator('[data-testid="stage"]').evaluate((el) => el.innerHTML + el.innerText)).replace(/\s/g, "");
  const served = JSON.stringify(await cfgNow());
  check("The typed phone number shows on the big screen", shown.includes("911734586") && served.includes("911 734 586"));
}
const pairedProbs = await layoutProblems();
check("Paired live-phone slide: no overflow", pairedProbs.length === 0, pairedProbs.join("; "));
await shot(`slide-${String(LIVE + 1).padStart(2, "0")}-paired`, `${LIVE + 1} · live-phone (paired)`);
const intruder = await mkPhone();
await intruder.pg.goto(`${BASE}/remote?pair=1`); // even the old pairing link
await sleep(1500);
const slideBefore = await slideIndex();
await intruder.pg.locator('[data-testid="next"]').tap();
await sleep(800);
check(
  "A second phone cannot pair or drive the show",
  (await cfgNow()).phone?.id !== undefined && (await slideIndex()) === slideBefore &&
    (await intruder.pg.locator('[data-testid="remote-status"]').getAttribute("data-paired")) === "no",
);
await intruder.ctx.close();
await screen.keyboard.press("r");
await sleep(800);
// R also returns to the first slide; back on the demo, the open phone pairs itself again
const freed = (await cfgNow()).phone === null;
await screen.keyboard.press("End");
await sleep(2500);
const repaired = (await cfgNow()).phone?.id;
const presenterId = await presenter.pg.evaluate(() => localStorage.getItem("mereb:phoneId"));
check("R on the laptop frees the paired phone; back on the demo the phone pairs itself again", freed && !!repaired && repaired === presenterId, `freed=${freed} repaired=${repaired} presenter=${presenterId}`);
await presenter.ctx.close();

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
const status = await screen.locator('[data-testid="link-status"]').getAttribute("data-status");
await screen.keyboard.press("ArrowRight");
await sleep(400);
const s3 = await slideIndex();
await screen.keyboard.press("End");
await sleep(800);
await screen.keyboard.press("Space");
await sleep(4500);
const offPhase = await phaseOf();
await shot("offline-approved", "server killed · keyboard only");
check(
  "Server killed mid-deck: keyboard still drives it to APPROVED",
  status === "offline" && s3 === 3 && offPhase === "approved",
  `link=${status} slide=${s3} phase=${offPhase}`,
);

// server comes back: screen reconnects and pushes its state
await context.setOffline(false);
await startServer();
await screen.waitForFunction(() => document.querySelector('[data-testid="link-status"]')?.getAttribute("data-status") === "live", null, { timeout: 15000 }).catch(() => {});
await sleep(800);
const cfg = await (await fetch(`${BASE}/api/config`)).json();
check(
  "Restarted server reconnects and adopts the laptop's state",
  cfg.state.slide === DEMO && cfg.state.phase === "paid",
  `server slide=${cfg.state.slide} phase=${cfg.state.phase}`,
);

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
