import dipAsset from "@/assets/scribe-dip.mp4.asset.json";
import writeAsset from "@/assets/scribe-write.mp4.asset.json";

// Motion clips for the hand, framed exactly like the still image. Each clip starts
// and ends on the still's pose, so they can be chained in any order.
// null = no clip (the hand stays still for that phase).
export const scribeClips: { write: string | null; dip: string | null } = {
  write: writeAsset.url,
  dip: dipAsset.url,
};

/** How long a phase lasts when its clip is missing. */
export const FALLBACK_PHASE_MS = 3000;
