import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ScribeActivityScroll } from "@/components/scribe/ScribeActivityScroll";

describe("Tess activity scroll", () => {
  afterEach(() => vi.restoreAllMocks());

  it("renders a quiet, empty Tess conversation panel", () => {
    render(<ScribeActivityScroll />);
    expect(screen.getByTestId("scribe-activity-scroll")).toHaveClass("absolute", "right-3");
    expect(screen.getByRole("log")).toBeEmptyDOMElement();
    expect(screen.getByText("TESS")).toBeInTheDocument();
  });

  it("prints submitted conversation messages and Tess activity, but not animation phases", () => {
    render(<ScribeActivityScroll />);
    fireEvent(window, new CustomEvent("tess:submit", { detail: { message: "Inspect this code" } }));
    fireEvent(
      window,
      new CustomEvent("tess:activity", { detail: { action: "Reading project files" } }),
    );
    fireEvent(window, new CustomEvent("scribe:phase", { detail: { phase: "writing" } }));
    const log = screen.getByRole("log");
    expect(log).toHaveTextContent("Inspect this code");
    expect(log).toHaveTextContent("Reading project files");
    expect(log).not.toHaveTextContent("writing");
  });

  it("ignores empty or unstructured activity events", () => {
    render(<ScribeActivityScroll />);
    fireEvent(window, new CustomEvent("tess:activity", { detail: {} }));
    fireEvent(window, new CustomEvent("tess:submit", { detail: {} }));
    expect(screen.getByRole("log")).toBeEmptyDOMElement();
  });
});
