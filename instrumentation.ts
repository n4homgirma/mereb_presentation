// Runs once when the Next.js server boots.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const placeholders = await import("./content/placeholders");
  const { listUnfilled } = await import("./lib/placeholders");
  const missing = listUnfilled({ ...placeholders });

  if (missing.length) {
    console.warn(
      `\n⚠  ${missing.length} placeholder(s) still unfilled — they show in YELLOW on screen.\n` +
        `   Edit content/placeholders.ts:\n` +
        missing.map((m) => `     · ${m}`).join("\n") +
        "\n",
    );
  } else {
    console.log("✓ All placeholders filled.");
  }

  // The start script prints a full banner. If someone ran `next start`
  // directly, still tell them what to type into the phone.
  if (!process.env.MEREB_LAUNCHER) {
    const { lanAddresses } = await import("./lib/server/hub");
    const port = process.env.PORT || "3000";
    const ips = lanAddresses();
    console.log(
      ips.length
        ? `\nPhone remote: ${ips.map((ip) => `http://${ip}:${port}/remote`).join("  or  ")}\n`
        : "\nNo LAN address found: the phone cannot connect. The keyboard still works.\n",
    );
  }
}
