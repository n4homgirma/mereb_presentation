import type { Metadata, Viewport } from "next";
import { colors } from "@/lib/brand";

export const metadata: Metadata = { title: "Mereb Pay — Remote" };

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: colors.deep,
};

export default function RemoteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
