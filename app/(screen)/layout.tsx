import { ShowProvider } from "@/components/show/ShowProvider";

/**
 * Mounts the show (state, keyboard, network canvas) ONCE for both the deck
 * and /ceremony. The canvas lives here, above the pages, so it never unmounts.
 */
export default function ScreenLayout({ children }: { children: React.ReactNode }) {
  return <ShowProvider>{children}</ShowProvider>;
}
