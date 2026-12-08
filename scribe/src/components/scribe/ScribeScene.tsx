import { useEffect, useRef, useState } from "react";
import sceneAsset from "@/assets/scribe-scene.png.asset.json";
import { phaseOnBusyChange, phaseOnMotionEnd, type ScribePhase } from "@/lib/scribe-cycle";
import { CandleFlame, SCENE } from "./CandleFlame";
import { FALLBACK_PHASE_MS, scribeClips } from "./clips";

/**
 * The scribe at his desk. The candle always flickers; while `busy` is true the
 * hand writes, dips the pen after every write, and rests once the agent is done.
 */
export function ScribeScene({
  busy,
  onPhaseChange,
}: {
  busy: boolean;
  onPhaseChange?: (phase: ScribePhase) => void;
}) {
  const [phase, setPhase] = useState<ScribePhase>("idle");
  const busyRef = useRef(busy);
  const imageRef = useRef<HTMLImageElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const writeRef = useRef<HTMLVideoElement>(null);
  const dipRef = useRef<HTMLVideoElement>(null);
  const activeClipRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    busyRef.current = busy;
    setPhase((current) => phaseOnBusyChange(current, busy));
  }, [busy]);

  useEffect(() => {
    onPhaseChange?.(phase);
    activeClipRef.current = null;
    if (phase === "idle") return;

    const advance = () => setPhase((current) => phaseOnMotionEnd(current, busyRef.current));
    const video = phase === "writing" ? writeRef.current : dipRef.current;
    if (!video) {
      const timer = window.setTimeout(advance, FALLBACK_PHASE_MS);
      return () => window.clearTimeout(timer);
    }
    video.currentTime = 0;
    video.addEventListener("ended", advance);
    video.play().then(() => {
      activeClipRef.current = video;
    }, advance);
    return () => video.removeEventListener("ended", advance);
    // onPhaseChange is a notification only; re-running on its identity would restart the clip.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const clipClass = (active: boolean) =>
    `scribe-clip absolute inset-0 size-full object-cover transition-opacity duration-200 ${
      active ? "opacity-100" : "opacity-0"
    }`;

  return (
    <div
      data-testid="scribe-scene"
      data-phase={phase}
      className="relative isolate w-full overflow-hidden"
      style={{ aspectRatio: `${SCENE.w} / ${SCENE.h}` }}
    >
      <img
        ref={imageRef}
        src={sceneAsset.url}
        alt="A hooded scribe with a galaxy for a face writes on a scroll by candlelight"
        width={SCENE.w}
        height={SCENE.h}
        fetchPriority="high"
        className="absolute inset-0 size-full object-cover"
      />
      {scribeClips.write && (
        <video
          ref={writeRef}
          src={scribeClips.write}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className={clipClass(phase === "writing")}
        />
      )}
      {scribeClips.dip && (
        <video
          ref={dipRef}
          src={scribeClips.dip}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className={clipClass(phase === "dipping")}
        />
      )}
      <CandleFlame imageRef={imageRef} clipRef={activeClipRef} glowRef={glowRef} />
      <div ref={glowRef} aria-hidden="true" className="candle-glow absolute inset-0" />
    </div>
  );
}
