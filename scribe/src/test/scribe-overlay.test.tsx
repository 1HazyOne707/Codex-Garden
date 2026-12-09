import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ScribeOverlay } from "@/components/scribe/ScribeOverlay";

describe("Scribe overlay", () => {
  it("provides an invisible, full-page positioning slot without intercepting input", () => {
    render(<ScribeOverlay />);

    const overlay = screen.getByTestId("scribe-overlay");
    const slot = screen.getByTestId("scribe-overlay-slot");

    expect(overlay).toHaveAttribute("data-scribe-overlay-root");
    expect(overlay).toHaveClass("pointer-events-none", "absolute", "inset-0", "z-20");
    expect(slot).not.toBeNull();
    expect(slot).toHaveClass("pointer-events-none", "absolute", "inset-0");
    expect(slot).toBeEmptyDOMElement();
  });

  it("can host independently positioned future elements", () => {
    render(
      <ScribeOverlay>
        <button className="pointer-events-auto absolute left-1/2 top-1/2">Future control</button>
      </ScribeOverlay>,
    );

    const control = screen.getByRole("button", { name: "Future control" });
    expect(control).toHaveClass("pointer-events-auto", "absolute", "left-1/2", "top-1/2");
  });
});
