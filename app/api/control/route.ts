import { applyControl, broadcast, hub, refuse } from "@/lib/server/hub";
import { PUBLIC_ACTIONS, type ControlBody } from "@/lib/show/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED = new Set<string>([...PUBLIC_ACTIONS, "sync", "pair", "mirror", "unpair"]);

export async function POST(req: Request) {
  let body: ControlBody;
  try {
    body = (await req.json()) as ControlBody;
  } catch {
    return Response.json({ ok: false, error: "Body must be JSON: { action }" }, { status: 400 });
  }
  if (!body || typeof body.action !== "string" || !ALLOWED.has(body.action)) {
    return Response.json(
      { ok: false, error: `action must be one of ${PUBLIC_ACTIONS.join(" | ")}` },
      { status: 400 },
    );
  }
  if (body.action === "goto" && typeof body.index !== "number") {
    return Response.json({ ok: false, error: "goto needs a numeric index" }, { status: 400 });
  }

  const refusal = refuse(body);
  // A refusal is an expected answer, not an HTTP error (keeps phone consoles clean).
  if (refusal) return Response.json({ ok: false, refused: true, error: refusal, state: hub().state });

  const origin = typeof body.origin === "string" ? body.origin.slice(0, 64) : null;
  const changed = applyControl(body);
  // Always broadcast control: a repeated PAY must still re-centre every screen.
  // Mirror updates (scrolling) are frequent, so only when something moved.
  if (changed || body.action !== "mirror") broadcast(origin);
  return Response.json({ ok: true, state: hub().state });
}
