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
}
