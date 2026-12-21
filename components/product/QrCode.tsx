"use client";

import { useMemo } from "react";
import QRCode from "qrcode";
import { MarkArt } from "@/components/ui/LogoArt";

/**
 * A real, scannable QR, generated locally (no network). Error correction H,
 * so the Mereb Pay mark in a cleared centre does not break it.
 */
export function QrCode({ value, className = "", cellClass = "fill-ui-button" }: { value: string; className?: string; cellClass?: string }) {
  const { size, cells } = useMemo(() => {
    const code = QRCode.create(value, { errorCorrectionLevel: "H" });
    const n = code.modules.size;
    const hole = Math.ceil(n * 0.22); // clear centre for the mark
    const lo = Math.floor((n - hole) / 2);
    const hi = lo + hole;
    const out: [number, number][] = [];
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++)
        if (code.modules.get(x, y) && !(x >= lo && x < hi && y >= lo && y < hi)) out.push([x, y]);
    return { size: n, cells: out };
  }, [value]);

  return (
    <div className={`relative ${className}`} data-qr-value={value}>
      <svg viewBox={`0 0 ${size} ${size}`} className="block w-full" shapeRendering="crispEdges" aria-label={`QR code for ${value}`}>
        {cells.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" className={cellClass} />
        ))}
      </svg>
      <MarkArt tone="dark" className="absolute top-1/2 left-1/2 size-[19%] -translate-x-1/2 -translate-y-1/2" />
    </div>
  );
}
