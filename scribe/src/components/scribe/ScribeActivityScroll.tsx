import { useEffect, useRef, useState } from "react";
import { ScrollText } from "lucide-react";

type ActivityEntry = {
  id: number;
  time: string;
  text: string;
};

function describeActivity(detail: unknown): string | null {
  if (typeof detail === "string" && detail.trim()) return detail.trim();
  if (!detail || typeof detail !== "object") return null;

  const value = detail as {
    message?: unknown;
    text?: unknown;
    action?: unknown;
    status?: unknown;
  };
  const text = [value.message, value.text, value.action, value.status].find(
    (item): item is string => typeof item === "string" && item.trim().length > 0,
  );
  return text?.trim() ?? null;
}

export function ScribeActivityScroll() {
  const [entries, setEntries] = useState<ActivityEntry[]>([]);
  const logRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);

  useEffect(() => {
    const appendEntry = (detail: unknown) => {
      const text = describeActivity(detail);
      if (!text) return;
      setEntries((current) =>
        [
          ...current,
          {
            id: nextId.current++,
            time: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            }),
            text,
          },
        ].slice(-250),
      );
    };

    const onActivity = (event: Event) => {
      appendEntry((event as CustomEvent<unknown>).detail);
    };
    const onSubmit = (event: Event) => {
      const detail = (event as CustomEvent<{ message?: unknown }>).detail;
      appendEntry(detail?.message);
    };

    window.addEventListener("tess:activity", onActivity);
    window.addEventListener("tess:submit", onSubmit);
    return () => {
      window.removeEventListener("tess:activity", onActivity);
      window.removeEventListener("tess:submit", onSubmit);
    };
  }, []);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [entries]);

  return (
    <aside
      aria-label="Tess activity"
      data-testid="scribe-activity-scroll"
      className="pointer-events-auto absolute right-3 top-3 bottom-[5.5rem] z-30 flex w-[min(17rem,43vw)] flex-col overflow-hidden rounded-sm border border-[#b99753] shadow-[0_5px_24px_#000c]"
      style={{
        background:
          "linear-gradient(90deg, #8d6d3d 0%, #e6d5ac 3%, #f0e4c8 9%, #e6d5ac 96%, #8d6d3d 100%)",
      }}
    >
      <header className="flex shrink-0 items-center gap-2 border-b border-[#a88a54] bg-gradient-to-b from-[#e8d6aa] to-[#c8ad78] px-3 py-2 text-[#392812] shadow-sm">
        <ScrollText size={16} strokeWidth={1.6} />
        <span className="font-display text-[10px] font-semibold tracking-[0.2em]">TESS</span>
        <span className="ml-auto size-1.5 rounded-full bg-[#7a5a24] shadow-[0_0_5px_#a77b29]" />
      </header>
      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        data-testid="scribe-activity-log"
        className="min-h-0 flex-1 overflow-y-auto px-3 py-2 font-serif text-[12px] leading-relaxed text-[#302313] [scrollbar-color:#9a7840_#dfd0ad] [scrollbar-width:thin]"
      >
        {entries.map((entry) => (
          <article key={entry.id} className="border-b border-[#9b7d4c]/30 py-2 last:border-b-0">
            <time className="mr-2 font-sans text-[9px] tracking-wide text-[#876b3f]">
              {entry.time}
            </time>
            <span>{entry.text}</span>
          </article>
        ))}
      </div>
    </aside>
  );
}
