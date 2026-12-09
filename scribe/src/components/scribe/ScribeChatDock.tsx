import { useState, type FormEvent } from "react";
import { ArrowUp, Code2, ScrollText } from "lucide-react";

export function ScribeChatDock() {
  const [message, setMessage] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = message.trim();
    if (!content) return;

    // The Tess runtime can subscribe to this event when its conversation bridge is connected.
    window.dispatchEvent(new CustomEvent("tess:submit", { detail: { message: content } }));
    setMessage("");
  }

  return (
    <section
      aria-label="Talk to Tess"
      data-testid="scribe-chat-dock"
      className="pointer-events-auto fixed inset-x-0 bottom-0 z-40 translate-y-6 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-5"
    >
      <div
        className="relative mx-auto flex h-[8.25rem] w-full items-center gap-3 overflow-hidden rounded-md border border-[#81502b] px-3 shadow-[0_-5px_24px_#000b, inset_0_1px_0_#fff8] sm:h-[8.5rem] sm:max-w-[88rem] sm:px-5"
        style={{
          background:
            "linear-gradient(180deg, #754323 0%, #603719 10%, #754323 24%, #593019 78%, #3b2113 94%, #21130c 100%)",
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-b from-[#b9824b] to-[#70401f]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-b from-[#3d2415] to-[#160d08]"
        />
        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#86542f] bg-[#24150d] text-[#c9975e] shadow-inner">
          <ScrollText size={19} strokeWidth={1.6} />
        </div>
        <div className="relative hidden shrink-0 flex-col leading-none sm:flex">
          <span className="font-display text-[11px] font-semibold tracking-[0.22em] text-[#e0c098]">
            TESS
          </span>
        </div>
        <form onSubmit={submit} className="relative flex min-w-0 flex-1 items-center gap-2">
          <label htmlFor="tess-message" className="sr-only">
            Message Tess or enter code
          </label>
          <textarea
            id="tess-message"
            data-testid="tess-message-input"
            rows={1}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder="Ask Tess anything, or enter code…"
            className="h-9 min-h-9 flex-1 resize-none rounded-sm border border-[#946039]/80 bg-[#3b2417]/95 px-3 py-2 font-serif text-sm text-[#f0d8b3] shadow-inner outline-none placeholder:text-[#bd956b] focus:border-[#c18b50] focus:ring-1 focus:ring-[#8b5a32] sm:text-base"
          />
          <span aria-hidden="true" className="hidden text-[#d0a878] sm:block">
            <Code2 size={18} />
          </span>
          <button
            type="submit"
            disabled={!message.trim()}
            aria-label="Send to Tess"
            className="flex h-9 w-10 shrink-0 items-center justify-center rounded-sm border border-[#3b2a12] bg-gradient-to-b from-[#3b3020] to-[#100d08] text-[#f0d58e] shadow-md transition hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4b3515] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ArrowUp size={19} />
          </button>
        </form>
      </div>
    </section>
  );
}
