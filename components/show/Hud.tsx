"use client";

import { useShow } from "./context";

/** Small, quiet status in the corner: the phone connection. */
export function Hud() {
  const { link, follower } = useShow();

  const label =
    link === "live"
      ? null
      : link === "connecting"
        ? "Connecting"
        : follower
          ? "Reconnecting to the show"
          : "Phone offline · keyboard works";

  return (
    <div
      data-testid="hud"
      className="pointer-events-none fixed right-[1.5rem] bottom-[1.25rem] z-50 flex items-center gap-[1.25rem] text-[0.8125rem] font-medium tracking-[0.08em] text-cloud/55"
    >
      <span className="flex items-center gap-[0.5rem]" data-testid="link-status" data-status={link} data-follower={follower ? "1" : undefined}>
        {label && <span>{label}</span>}
        <span
          className={`inline-block size-[0.5rem] rounded-full ${
            link === "live" ? "bg-aqua/70" : link === "connecting" ? "bg-cloud/40" : "border border-cloud/70"
          }`}
        />
      </span>
    </div>
  );
}
