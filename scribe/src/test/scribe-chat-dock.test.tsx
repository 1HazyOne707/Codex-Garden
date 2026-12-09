import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ScribeChatDock } from "@/components/scribe/ScribeChatDock";

describe("Scribe chat dock", () => {
  afterEach(() => vi.restoreAllMocks());

  it("provides an opaque bottom composer with a message/code input", () => {
    render(<ScribeChatDock />);
    expect(screen.getByTestId("scribe-chat-dock")).toHaveClass("fixed", "inset-x-0", "bottom-0");
    expect(screen.getByLabelText("Message Tess or enter code")).toHaveAttribute(
      "placeholder",
      "Ask Tess anything, or enter code…",
    );
    expect(screen.getByRole("button", { name: "Send to Tess" })).toBeDisabled();
  });

  it("emits the submitted text for the Tess runtime bridge", () => {
    const dispatch = vi.spyOn(window, "dispatchEvent");
    render(<ScribeChatDock />);
    fireEvent.change(screen.getByTestId("tess-message-input"), {
      target: { value: "Explain this function" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send to Tess" }));

    const event = dispatch.mock.calls
      .map(([value]) => value)
      .find((value) => value instanceof CustomEvent && value.type === "tess:submit");
    expect(event).toBeInstanceOf(CustomEvent);
    expect((event as CustomEvent).detail).toEqual({ message: "Explain this function" });
    expect(screen.getByTestId("tess-message-input")).toHaveValue("");
  });
});
