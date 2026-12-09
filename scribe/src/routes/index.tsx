import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ScribeScene } from "@/components/scribe/ScribeScene";
import { ScribeOverlay } from "@/components/scribe/ScribeOverlay";
import { ScribeBookStack } from "@/components/scribe/ScribeBookStack";
import { ScribeChatDock } from "@/components/scribe/ScribeChatDock";
import { ScribeActivityScroll } from "@/components/scribe/ScribeActivityScroll";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tess" },
      {
        name: "description",
        content: "Tess — a visual interface for thought and work.",
      },
      { property: "og:title", content: "Tess" },
      {
        property: "og:description",
        content: "Tess — a visual interface for thought and work.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [busy, setBusy] = useState(false);
  const oneShotWriteRef = useRef(false);

  useEffect(() => {
    const onSubmit = () => {
      oneShotWriteRef.current = true;
      setBusy(true);
    };
    window.addEventListener("tess:submit", onSubmit);
    return () => window.removeEventListener("tess:submit", onSubmit);
  }, []);

  return (
    <main className="relative isolate flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4 py-8">
      <h1 className="sr-only">Tess</h1>
      <div className="w-full max-w-5xl border border-border shadow-candle">
        <ScribeScene
          busy={busy}
          onPhaseChange={(nextPhase) => {
            if (nextPhase === "writing" && oneShotWriteRef.current) {
              oneShotWriteRef.current = false;
              setBusy(false);
            }
          }}
        />
      </div>
      <ScribeOverlay>
        <ScribeBookStack />
        <ScribeActivityScroll />
      </ScribeOverlay>
      <ScribeChatDock />
    </main>
  );
}
