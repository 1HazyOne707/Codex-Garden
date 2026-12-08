// The scribe's routine: rest until the agent is busy, write, then always dip
// the pen after a write; keep going only while the agent is still busy.
export type ScribePhase = "idle" | "writing" | "dipping";

/** Phase to enter when the agent's busy state changes. */
export function phaseOnBusyChange(phase: ScribePhase, busy: boolean): ScribePhase {
  return phase === "idle" && busy ? "writing" : phase;
}

/** Phase to enter when the current motion has finished playing. */
export function phaseOnMotionEnd(phase: ScribePhase, busy: boolean): ScribePhase {
  if (phase === "writing") return "dipping";
  if (phase === "dipping") return busy ? "writing" : "idle";
  return phase;
}
