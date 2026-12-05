// From bunk.host's source: bunk-site/src/figures/rack.model.ts (commit 1750577).
// Fig 1, "The bunk": the model both the build (rack.ts) and the live script
// (live/rack.ts) read. A host Mac sleeps under a two-berth bunk frame; each berth
// is a drawer that holds one guest (a macOS VM). Two berths because macOS runs at
// most two macOS VMs per Mac; the dial counts memory the way placement does:
// the owner's 6 GB reserve plus every guest's memory, never past the Mac's RAM.
import * as k from "../kit/iso-kit.ts";
import { outlineAt, tightFit } from "./fit.ts";

export const WIDTH = 600;

export const PLATE = { x: -132, y: -92, w: 276, d: 196, r: 10 };
export const PLATE_H = 10;
export const FOOT_H = 5;

/** Post centres sit 4 in from the frame's corners. */
export const FRAME = { x: -100, y: -64, w: 200, d: 128, r: 3 };
export const POST_R = 4.6;
export const POST_IN = 5;
export const POST_TOP = 168;

/** Deck tops (z) of the lower and upper berths. */
export const DECK_H = 4;
export const DECKS = [52, 108];
export const RUNNER_H = 2;
export const TRAY = { x: -90, y: -50, w: 178, d: 100, r: 3 };
export const TRAY_H = 2.6;
/** How far a drawer slides out along +x to take or give back a guest. */
export const OUT = 128;

/** The guest: a small Mac in its berth, built at the berth's origin. */
export const GUEST = { x: -40, y: -40, w: 80, d: 80, r: 13 };
export const GUEST_H = 22;
/** Where a guest waits above an open drawer before it settles in. */
export const DROP = 96;

export const HOST = { x: -56, y: -50, w: 100, d: 100, r: 15 };
export const HOST_H = 34;

/** The memory dial on the plate (GB): a 24 GB Mac, two mac.small guests (8 GB each). */
export const DIAL = [4, 78] as const;
export const DIAL_R = 15;
export const DIAL_Z = 0;
export const DIAL_H = 7;
export const RAM_GB = 24;
export const RESERVE_GB = 6;
export const GUEST_GB = 8;

/** Framed tight to the still drawing (fit.ts): plate, feet and the posts' caps. */
const FIT = tightFit(
  [
    ...outlineAt(PLATE, 0),
    ...outlineAt(PLATE, -PLATE_H),
    ...k.corners(PLATE, 24).flatMap(([x, y]) => outlineAt({ x: x - 7.5, y: y - 7.5, w: 15, d: 15, r: 7.5 }, -PLATE_H - FOOT_H)),
    ...k.boxCorners(FRAME, 0, POST_TOP + 3),
  ],
  WIDTH,
  { azimuth: 38 },
);
export const P = FIT.P;
export const HEIGHT = FIT.height;

/** z of a berth's tray top (where a guest stands). */
export const trayTop = (berth: number) => DECKS[berth] + DECK_H + RUNNER_H + TRAY_H;

/** Dial needle for `gb` of the Mac's RAM in use: a 270° sweep from the lower left. */
export const DIAL_FROM = -Math.PI * 0.75;
export const DIAL_SPAN = Math.PI * 1.5;
export function needleOf(gb: number) {
  const angle = DIAL_FROM + DIAL_SPAN * Math.min(1, Math.max(0, gb / RAM_GB));
  const [x, y] = DIAL;
  const top = DIAL_Z + DIAL_H + 0.2;
  // radialTicks' convention: angle 0 points to −y, increasing clockwise from above.
  const tip: k.Plane = [x + Math.sin(angle) * (DIAL_R - 4.2), y - Math.cos(angle) * (DIAL_R - 4.2)];
  const tail: k.Plane = [x - Math.sin(angle) * 3, y + Math.cos(angle) * 3];
  return k.lineOnTop(tail, tip, top, P);
}
