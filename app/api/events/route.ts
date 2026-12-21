import { hub, sseMessage } from "@/lib/server/hub";
import type { Broadcast } from "@/lib/show/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PING_MS = 15_000;

export async function GET(req: Request) {
  const h = hub();
  const enc = new TextEncoder();
  let cleanup = () => {};

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let open = true;
      const send = (chunk: string) => {
        if (!open) return;
        try {
          controller.enqueue(enc.encode(chunk));
        } catch {
          cleanup();
        }
      };

      send("retry: 1500\n\n");
      const hello: Broadcast = { state: h.state, origin: null };
      send(sseMessage("state", hello));
      h.subscribers.add(send);

      // Comment ping keeps proxies from dropping the stream. The `hb` event is
      // the same heartbeat in a form the browser can see, so the screen can
      // notice a silently dead connection and reconnect.
      const ping = setInterval(() => {
        send(`: ping ${Date.now()}\n\n`);
        send(sseMessage("hb", Date.now()));
      }, PING_MS);

      cleanup = () => {
        if (!open) return;
        open = false;
        clearInterval(ping);
        h.subscribers.delete(send);
        try {
          controller.close();
        } catch {}
      };
      req.signal.addEventListener("abort", () => cleanup());
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-store, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
