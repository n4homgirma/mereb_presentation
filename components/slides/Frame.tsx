"use client";

/** Shared slide margins. Content sits in the 1920×1080 design space. */
export function Frame({ children, center = false, className = "" }: { children: React.ReactNode; center?: boolean; className?: string }) {
  return (
    <div
      className={`absolute inset-0 flex flex-col justify-center px-[10rem] pt-[8rem] pb-[8rem] ${
        center ? "items-center text-center" : "items-start"
      } ${className}`}
    >
      {children}
    </div>
  );
}
