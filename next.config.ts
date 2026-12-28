import os from "node:os";
import type { NextConfig } from "next";

/**
 * `next dev` blocks its dev assets for any hostname except localhost and the
 * one it was started with (0.0.0.0). Allow every LAN address of this machine,
 * so the slides also open from another computer. (Only matters for `--dev`.)
 */
function lanHosts(): string[] {
  const out: string[] = [os.hostname(), `${os.hostname()}.local`];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list ?? []) if (a.family === "IPv4" && !a.internal) out.push(a.address);
  }
  return [...new Set(out)];
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  reactStrictMode: true,
  allowedDevOrigins: lanHosts(),
};

export default nextConfig;
