import { headers } from "next/headers";
import { ShowProvider } from "@/components/show/ShowProvider";
import { remoteUrls, resolvePort } from "@/lib/server/hub";

export const dynamic = "force-dynamic";

/**
 * Mounts the show (state, keyboard, network canvas) ONCE for both the deck
 * and /ceremony. The canvas lives here, above the pages, so it never unmounts.
 */
export default async function ScreenLayout({ children }: { children: React.ReactNode }) {
  const port = resolvePort((await headers()).get("host"));
  return (
    <ShowProvider phoneUrls={remoteUrls(port)}>
      {children}
    </ShowProvider>
  );
}
