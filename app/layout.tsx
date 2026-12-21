import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import localFont from "next/font/local";
import { colors, cssVariables } from "@/lib/brand";
import "./globals.css";

// Self-hosted: no request ever leaves the laptop.
const albert = localFont({
  src: [
    { path: "./fonts/AlbertSans-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/AlbertSans-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/AlbertSans-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/AlbertSans-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/AlbertSans-800.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-albert",
  display: "block",
  preload: true,
});

export const metadata: Metadata = {
  title: "Mereb Pay — First Look",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: colors.deep,
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={albert.variable} style={cssVariables() as CSSProperties}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
