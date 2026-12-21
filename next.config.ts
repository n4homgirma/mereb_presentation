import os from "node:os";
import type { NextConfig } from "next";

/**
 * The phone opens the show by this laptop's LAN address (e.g. 192.168.1.58).
 * `next dev` blocks its dev assets for any hostname except localhost and the
 * one it was started with (0.0.0.0), so the phone page would never become
 * interactive. Allow every LAN address of this machine. (Production
 * `next start` has no such check; this only matters for `--dev`.)
 */
function lanHosts(): string[] {
  const out: string[] = [os.hostname(), `${os.hostname()}.local`];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list ?? []) if (a.family === "IPv4" && !a.internal) out.push(a.address);
  }
  return [...new Set(out)];
}

const nextConfig: NextConfig = {
  // SSE must stream unbuffered; gzip would hold events back. LAN-only, so no loss.
  compress: false,
  poweredByHeader: false,
  devIndicators: false,
  reactStrictMode: true,
  allowedDevOrigins: lanHosts(),
};

export default nextConfig;
