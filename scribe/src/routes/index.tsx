import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ScribeScene } from "@/components/scribe/ScribeScene";
import { ScribeOverlay } from "@/components/scribe/ScribeOverlay";
import { Button } from "@/components/ui/button";
import type { ScribePhase } from "@/lib/scribe-cycle";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "The Scribe" },
      {
        name: "description",
        content: "A candlelit scribe who writes whenever the agent is at work.",
      },
      { property: "og:title", content: "The Scribe" },
      {
        property: "og:description",
        content: "A candlelit scribe who writes whenever the agent is at work.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const PHASE_LABEL: Record<ScribePhase, string> = {
  idle: "Resting",
  writing: "Writing…",
  dipping: "Dipping the pen…",
};

function Index() {
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState<ScribePhase>("idle");

  // An agent on the page can drive the scribe:
  // window.dispatchEvent(new CustomEvent("scribe:busy", { detail: true | false }))
  useEffect(() => {
    const onBusy = (event: Event) => setBusy(Boolean((event as CustomEvent<unknown>).detail));
    window.addEventListener("scribe:busy", onBusy);
    return () => window.removeEventListener("scribe:busy", onBusy);
  }, []);

  return (
    <main className="relative isolate flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4 py-8">
      <h1 className="sr-only">The Scribe</h1>
      <div className="w-full max-w-5xl border border-border shadow-candle">
        <ScribeScene busy={busy} onPhaseChange={setPhase} />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <p
          role="status"
          className="min-w-44 font-display text-sm tracking-[0.2em] text-muted-foreground uppercase"
        >
          {PHASE_LABEL[phase]}
        </p>
        <Button
          variant={busy ? "default" : "outline"}
          aria-pressed={busy}
          onClick={() => setBusy((value) => !value)}
          className="font-display tracking-widest uppercase"
        >
          {busy ? "Agent is working" : "Test: agent starts working"}
        </Button>
      </div>
      <ScribeOverlay />
    </main>
  );
}
