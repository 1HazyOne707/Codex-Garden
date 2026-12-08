import { describe, expect, it } from "vitest";
import { phaseOnBusyChange, phaseOnMotionEnd } from "@/lib/scribe-cycle";

describe("scribe routine", () => {
  it("writes only when the agent is doing something", () => {
    expect(phaseOnBusyChange("idle", false)).toBe("idle");
    expect(phaseOnBusyChange("idle", true)).toBe("writing");
  });

  it("dips the pen after each write, even if the agent has finished", () => {
    expect(phaseOnMotionEnd("writing", true)).toBe("dipping");
    expect(phaseOnMotionEnd("writing", false)).toBe("dipping");
  });

  it("writes again after the dip while busy, otherwise rests", () => {
    expect(phaseOnMotionEnd("dipping", true)).toBe("writing");
    expect(phaseOnMotionEnd("dipping", false)).toBe("idle");
  });
});
