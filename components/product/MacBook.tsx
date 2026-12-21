"use client";

/**
 * A MacBook: aluminium lid, black bezel with the notch, a 16:10 screen and
 * the base with its finger groove. Width comes from the parent; the screen
 * is `relative`, so children can be positioned inside it.
 */
export function MacBook({ children, screenProps }: { children: React.ReactNode; screenProps?: Record<string, string> }) {
  return (
    <div className="relative w-full">
      {/* lid */}
      <div className="mx-auto w-[86%] rounded-t-[1.7rem] rounded-b-[0.3rem] bg-gradient-to-b from-zinc-500 via-zinc-700 to-zinc-800 p-[0.3rem] shadow-[0_3rem_6rem_-2rem_rgba(0,0,0,0.75)]">
        <div className="relative rounded-t-[1.45rem] rounded-b-[0.2rem] bg-black px-[1.1%] pt-[1.5%] pb-[1.2%]">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[0.3rem] bg-ui-canvas" data-mac-screen {...screenProps}>
            {children}
            {/* the notch */}
            <span className="absolute top-0 left-1/2 z-20 h-[2.6%] w-[9%] -translate-x-1/2 rounded-b-[0.5rem] bg-black" />
          </div>
        </div>
      </div>
      {/* base */}
      <div className="relative h-[1.35rem] w-full rounded-t-[0.25rem] rounded-b-[1.6rem] bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-600 shadow-[0_1.2rem_2rem_-0.8rem_rgba(0,0,0,0.6)]">
        <span className="absolute top-0 left-1/2 h-[0.5rem] w-[15%] -translate-x-1/2 rounded-b-[0.7rem] bg-zinc-500/90" />
      </div>
    </div>
  );
}
