import type { ReactNode } from "react";

/**
 * Transparent positioning surface above the complete Scribe page.
 * Future controls belong inside the canvas slot and position themselves there.
 * The empty layer has no visual treatment and does not intercept page input.
 */
export function ScribeOverlay({ children }: { children?: ReactNode }) {
  return (
    <div
      data-testid="scribe-overlay"
      data-scribe-overlay-root
      className="pointer-events-none absolute inset-0 z-20"
    >
      <div
        data-testid="scribe-overlay-slot"
        data-scribe-overlay-slot="canvas"
        className="pointer-events-none absolute inset-0"
      >
        {children}
      </div>
    </div>
  );
}
