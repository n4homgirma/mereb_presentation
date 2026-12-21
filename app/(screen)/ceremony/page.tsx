import type { Metadata } from "next";
import { Ceremony } from "@/components/show/Ceremony";

export const metadata: Metadata = { title: "Mereb Pay — First Transaction" };

/** The finale on its own, for when leadership presents their own slides. */
export default function CeremonyPage() {
  return (
    <main className="stage" data-testid="stage">
      <Ceremony />
    </main>
  );
}
