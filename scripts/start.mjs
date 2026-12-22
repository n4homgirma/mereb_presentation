#!/usr/bin/env node
/**
 * One command to run the show.
 *  - builds if the code changed since the last build (or never built)
 *  - picks port 7788, or the next free one
 *  - binds 0.0.0.0 so the phone can reach it
 *  - prints every address to type into the phone
 * Usage: node scripts/start.mjs [--dev] [--rebuild]
 */
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

const args = new Set(process.argv.slice(2));
const dev = args.has("--dev");
const DEFAULT_PORT = Number(process.env.PORT) || 7788;
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1", MEREB_LAUNCHER: "1" };

const B = (s) => `\x1b[1m${s}\x1b[0m`;
const AQUA = (s) => `\x1b[36m${s}\x1b[0m`;
const YELLOW = (s) => `\x1b[33m${s}\x1b[0m`;
const RED = (s) => `\x1b[31m${s}\x1b[0m`;

const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
if (!fs.existsSync(nextBin)) {
  console.error(RED("\nThe app is not installed yet. Run  npm install  once (needs internet), then try again.\n"));
  process.exit(1);
}

// ── build only when needed ────────────────────────────────────────────
function newestMtime(p) {
  if (!fs.existsSync(p)) return 0;
  const st = fs.statSync(p);
  if (!st.isDirectory()) return st.mtimeMs;
  let max = 0;
  for (const e of fs.readdirSync(p)) max = Math.max(max, newestMtime(path.join(p, e)));
  return max;
}

function needsBuild() {
  const id = path.join(root, ".next", "BUILD_ID");
  if (!fs.existsSync(id)) return true;
  const built = fs.statSync(id).mtimeMs;
  const sources = ["app", "components", "content", "lib", "public", "instrumentation.ts", "next.config.ts", "package.json"];
  return sources.some((s) => newestMtime(path.join(root, s)) > built);
}

if (!dev && (args.has("--rebuild") || needsBuild())) {
  console.log(AQUA("\nBuilding the deck (about 30 seconds)…\n"));
  const r = spawnSync(process.execPath, [nextBin, "build"], { stdio: "inherit", env });
  if (r.status !== 0) {
    console.error(RED("\nThe build failed. If you just edited a file in content/, check it for a missing quote or comma.\n"));
    process.exit(1);
  }
}

// ── find a free port ──────────────────────────────────────────────────
function free(port) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.once("error", () => resolve(false));
    srv.once("listening", () => srv.close(() => resolve(true)));
    srv.listen({ port, host: "0.0.0.0", exclusive: true });
  });
}

let port = DEFAULT_PORT;
while (!(await free(port))) port++;
if (port !== DEFAULT_PORT) {
  console.log(YELLOW(`\nPort ${DEFAULT_PORT} is busy, so the show is using port ${port} instead.`));
}

// ── start Next ────────────────────────────────────────────────────────
const child = spawn(process.execPath, [nextBin, dev ? "dev" : "start", "-H", "0.0.0.0", "-p", String(port)], {
  stdio: "inherit",
  env: { ...env, PORT: String(port) },
});

const forward = (sig) => () => child.kill(sig);
process.on("SIGINT", forward("SIGINT"));
process.on("SIGTERM", forward("SIGTERM"));
child.on("exit", (code) => process.exit(code ?? 0));

// ── banner once it answers ────────────────────────────────────────────
function lanIps() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list ?? []) {
      if (a.family === "IPv4" && !a.internal && !a.address.startsWith("169.254.")) out.push(a.address);
    }
  }
  const rank = (ip) => (ip.startsWith("192.168.") ? 0 : ip.startsWith("10.") ? 1 : ip.startsWith("172.") ? 2 : 3);
  return [...new Set(out)].sort((a, b) => rank(a) - rank(b));
}

function ping() {
  return new Promise((resolve) => {
    const req = http.get({ host: "127.0.0.1", port, path: "/api/config", timeout: 1500 }, (res) => {
      res.resume();
      resolve(res.statusCode === 200);
    });
    req.on("error", () => resolve(false));
    req.on("timeout", () => {
      req.destroy();
      resolve(false);
    });
  });
}

for (let i = 0; i < 120 && !(await ping()); i++) await new Promise((r) => setTimeout(r, 500));

const ips = lanIps();
const line = "─".repeat(60);
console.log(`
${AQUA(line)}
  ${B("MEREB PAY · LAUNCH DECK IS RUNNING")}

  Big screen (this laptop):   ${B(`http://localhost:${port}`)}
  Finale only:                http://localhost:${port}/ceremony

  ${B("Other PCs (extra screens), type ONE of these")} (same Wi-Fi; they follow, never drive):
${ips.length ? ips.map((ip) => `     ${AQUA(`http://${ip}:${port}/?follow`)}`).join("\n") : YELLOW("     No network found. Other PCs can't connect.")}

  ${B("On the phone, type ONE of these")} (same Wi-Fi as this laptop):
${ips.length ? ips.map((ip) => `     ${AQUA(B(`http://${ip}:${port}/remote`))}`).join("\n") : YELLOW("     No network found. Phone won't connect; the keyboard still works.")}

  Keyboard always works:  → next   ← back   Space fires the finale
  Stop the show:          Ctrl + C
${AQUA(line)}
`);
