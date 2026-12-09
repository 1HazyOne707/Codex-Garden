import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ScribeBookStack } from "@/components/scribe/ScribeBookStack";

describe("Scribe book stack", () => {
  it("renders seven individually accessible book buttons", () => {
    render(<ScribeBookStack />);

    expect(screen.getByRole("navigation", { name: "Scribe library" })).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(7);
    expect(screen.getByRole("button", { name: "Book 1" })).toHaveAttribute("aria-pressed", "false");
  });

  it("visually selects a book and allows it to be deselected", () => {
    render(<ScribeBookStack />);

    const book = screen.getByRole("button", { name: "Book 3" });
    fireEvent.click(book);
    expect(book).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(book);
    expect(book).toHaveAttribute("aria-pressed", "false");
  });
});
