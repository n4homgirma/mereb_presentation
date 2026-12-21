"use client";

import { useEffect, useRef } from "react";
import { colors, rgb } from "@/lib/brand";

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vr: number;
  tilt: number;
  color: string;
  born: number;
}

const PALETTE = [
  `rgb(${rgb(colors.aqua).join(",")})`,
  `rgb(${rgb(colors.aqua).join(",")})`,
  `rgb(${rgb(colors.cloud).join(",")})`,
  `rgba(${rgb(colors.aqua).join(",")},0.55)`,
];

const LIFE_MS = 4200;

/** Confetti from both bottom corners. Fires when fireKey changes to a non-zero value. */
export function Confetti({ fireKey }: { fireKey: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!fireKey) return;
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const s = H / 1080; // keep the arc the same on any projector
    const pieces: Piece[] = [];
    const t0 = performance.now() + 250; // land just after the checkmark starts
    const burst = (fromLeft: boolean, delay: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const angle = (fromLeft ? -1 : 1) * (0.18 + Math.random() * 0.42); // radians from vertical
        const speed = (1500 + Math.random() * 950) * s;
        pieces.push({
          x: fromLeft ? -10 : W + 10,
          y: H + 10,
          vx: -Math.sin(angle) * speed,
          vy: -Math.cos(angle) * speed,
          w: (8 + Math.random() * 8) * s,
          h: (4 + Math.random() * 5) * s,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 14,
          tilt: Math.random() * Math.PI * 2,
          color: PALETTE[(Math.random() * PALETTE.length) | 0],
          born: t0 + delay + Math.random() * 180,
        });
      }
    };
    burst(true, 0, 110);
    burst(false, 0, 110);
    burst(true, 380, 60);
    burst(false, 380, 60);

    let raf = 0;
    let last = performance.now();
    const g = 2100 * s;
    const frame = (t: number) => {
      const dt = Math.min(0.04, (t - last) / 1000);
      last = t;
      ctx.clearRect(0, 0, W, H);
      let alive = 0;
      for (const p of pieces) {
        if (t < p.born) {
          alive++;
          continue;
        }
        const age = t - p.born;
        if (age > LIFE_MS) continue;
        alive++;
        p.vy += g * dt;
        p.vx *= Math.exp(-dt * 1.6);
        p.vy *= Math.exp(-dt * 1.1);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.tilt += dt * 9;
        const fade = age > LIFE_MS - 900 ? (LIFE_MS - age) / 900 : 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, fade);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.tilt));
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (alive) raf = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, W, H);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, W, H);
    };
  }, [fireKey]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-40 h-full w-full" />;
}
