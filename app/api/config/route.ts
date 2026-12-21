import { headers } from "next/headers";
import { hub, lanAddresses, remoteUrls, resolvePort } from "@/lib/server/hub";
import type { ConfigResponse } from "@/lib/show/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const port = resolvePort((await headers()).get("host"));
  const body: ConfigResponse = {
    port,
    ips: lanAddresses(),
    remoteUrls: remoteUrls(port),
    state: hub().state,
  };
  return Response.json(body, { headers: { "Cache-Control": "no-store" } });
}
