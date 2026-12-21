"use client";

import { useEffect, useRef } from "react";
import { colors, networkTokens, rgb } from "@/lib/brand";

/**
 * The woven net — Mereb's own metaphor — behind every slide.
 * Mounted once in the screen layout and never unmounted, so it persists
 * through every slide transition.
 */
export type NetMode = "calm" | "armed" | "wave" | "glow";

interface Levels {
  node: number;
  edge: number;
  /** 0 = aqua, 1 = warm cloud */
  warm: number;
  /** drift speed multiplier */
  speed: number;
}

const TARGET: Record<NetMode, Levels> = {
  // One look for the whole show; only the processing wave (below) changes it.
  calm: { node: 0.42, edge: 0.15, warm: 0, speed: 1 },
  armed: { node: 0.42, edge: 0.15, warm: 0, speed: 1 },
  wave: { node: 0.36, edge: 0.12, warm: 0, speed: 0.6 },
  glow: { node: 0.42, edge: 0.15, warm: 0, speed: 1 },
};

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** wave energy, decays after the front passes */
  lit: number;
}

const AQUA = rgb(colors.aqua);
const CLOUD = rgb(colors.cloud);

export function NetworkCanvas({ mode, waveKey }: { mode: NetMode; waveKey: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ mode, waveStart: -1 });

  useEffect(() => {
    live.current.mode = mode;
  }, [mode]);

  useEffect(() => {
    if (waveKey > 0) live.current.waveStart = performance.now();
  }, [waveKey]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let W = 0;
    let H = 0;
    let raf = 0;
    let last = performance.now();
    const nodes: Node[] = [];
    const lv: Levels = { ...TARGET.calm };

    const seed = () => {
      nodes.length = 0;
      for (let i = 0; i < networkTokens.nodes; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 6 + Math.random() * 12; // px per second
        nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, lit: 0 });
      }
    };

    const resize = () => {
      const dpr = Math.min(networkTokens.maxDpr, window.devicePixelRatio || 1);
      const pw = W;
      const ph = H;
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!nodes.length || !pw || !ph) seed();
      else
        for (const n of nodes) {
          n.x *= W / pw;
          n.y *= H / ph;
        }
    };

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;

      const { mode: m, waveStart } = live.current;
      const target = TARGET[m];
      const k = 1 - Math.exp(-dt * 2.2); // ease levels toward the target
      lv.node += (target.node - lv.node) * k;
      lv.edge += (target.edge - lv.edge) * k;
      lv.warm += (target.warm - lv.warm) * k;
      lv.speed += (target.speed - lv.speed) * k;

      const breathe = m === "glow" ? 0.88 + 0.12 * Math.sin(t / 1100) : 1;
      const linkDist = Math.max(120, Math.min(230, Math.hypot(W, H) * 0.085));

      // wavefront: sweeps left → right across the whole viewport
      const band = W * 0.07;
      let wx = -Infinity;
      if (m === "wave" && waveStart >= 0) {
        const p = (t - waveStart) / networkTokens.waveMs;
        wx = -band + p * (W + band * 2);
      }

      const move = !reduced.matches;
      for (const n of nodes) {
        if (move) {
          n.x += n.vx * dt * lv.speed;
          n.y += n.vy * dt * lv.speed;
          if (n.x < -20) n.x = W + 20;
          else if (n.x > W + 20) n.x = -20;
          if (n.y < -20) n.y = H + 20;
          else if (n.y > H + 20) n.y = -20;
        }
        if (wx > -Infinity) {
          const d = (n.x - wx) / band;
          const hit = Math.exp(-d * d);
          n.lit = Math.max(n.lit * Math.exp(-dt * 0.9), hit);
        } else {
          n.lit *= Math.exp(-dt * (m === "glow" ? 0.6 : 2));
        }
      }

      ctx.clearRect(0, 0, W, H);
      const cr = AQUA[0] + (CLOUD[0] - AQUA[0]) * lv.warm;
      const cg = AQUA[1] + (CLOUD[1] - AQUA[1]) * lv.warm;
      const cb = AQUA[2] + (CLOUD[2] - AQUA[2]) * lv.warm;
      const base = `${cr | 0},${cg | 0},${cb | 0}`;
      const hot = `${AQUA[0]},${AQUA[1]},${AQUA[2]}`;

      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (Math.abs(dx) > linkDist || Math.abs(dy) > linkDist) continue;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d > linkDist) continue;
          const lit = Math.max(a.lit, b.lit);
          const alpha = (1 - d / linkDist) * Math.min(0.9, lv.edge * breathe + lit * 0.55);
          if (alpha < 0.008) continue;
          ctx.strokeStyle = `rgba(${lit > 0.15 ? hot : base},${alpha.toFixed(3)})`;
          ctx.lineWidth = 1 + lit * 0.8;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      for (const n of nodes) {
        const alpha = Math.min(1, lv.node * breathe + n.lit * 0.75);
        const r = 1.6 + n.lit * 2.4;
        ctx.fillStyle = `rgba(${n.lit > 0.15 ? hot : base},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const start = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else start();
    };

    resize();
    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 h-full w-full" />;
}
