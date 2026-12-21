"use client";

import { useEffect, useRef, useState } from "react";
import type { Broadcast } from "./types";

export type LinkStatus = "connecting" | "live" | "offline";

const HEARTBEAT_TIMEOUT_MS = 40_000; // server beats every 15s
const MAX_BACKOFF_MS = 5_000;

/**
 * Subscribe to /api/events and keep reconnecting forever.
 * `onOpen` fires on every (re)connect, before that connection's first state.
 */
export function useServerLink(onState: (b: Broadcast, fresh: boolean) => void): LinkStatus {
  const [status, setStatus] = useState<LinkStatus>("connecting");
  const cb = useRef(onState);
  cb.current = onState;

  useEffect(() => {
    let es: EventSource | null = null;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let watchdog: ReturnType<typeof setTimeout> | undefined;
    let attempt = 0;
    let disposed = false;

    const armWatchdog = () => {
      clearTimeout(watchdog);
      watchdog = setTimeout(() => {
        // Nothing heard for too long: the connection is dead even if the
        // browser has not noticed. Start over.
        es?.close();
        setStatus("offline");
        schedule();
      }, HEARTBEAT_TIMEOUT_MS);
    };

    const schedule = () => {
      if (disposed) return;
      clearTimeout(retry);
      const delay = Math.min(MAX_BACKOFF_MS, 500 * 2 ** attempt);
      attempt++;
      retry = setTimeout(connect, delay);
    };

    function connect() {
      if (disposed) return;
      es?.close();
      let fresh = true;
      es = new EventSource("/api/events");

      es.addEventListener("state", (e) => {
        attempt = 0;
        setStatus("live");
        armWatchdog();
        try {
          cb.current(JSON.parse((e as MessageEvent).data) as Broadcast, fresh);
        } finally {
          fresh = false;
        }
      });
      es.addEventListener("hb", armWatchdog);
      es.onerror = () => {
        // Take over reconnection ourselves: EventSource gives up for good on
        // some failures (e.g. a non-200 while the server restarts).
        es?.close();
        clearTimeout(watchdog);
        setStatus("offline");
        schedule();
      };
    }

    connect();
    const onOnline = () => {
      attempt = 0;
      connect();
    };
    window.addEventListener("online", onOnline);

    return () => {
      disposed = true;
      clearTimeout(retry);
      clearTimeout(watchdog);
      window.removeEventListener("online", onOnline);
      es?.close();
    };
  }, []);

  return status;
}
