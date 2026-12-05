// From bunk.host's source: bunk-site/src/figures/fit.ts (commit 1750577).
// Tight framing for the page's figures: the viewBox is exactly the drawing's projected
// bounds (`pad` adds room; 0: strokes overflow by half their width), so its visible left and right edges are the SVG's
// edges and line up with the page's content edges. The width is fixed; scale and height
// follow. Parts that move outside the still frame (an open drawer, a Mac in the air)
// overflow the SVG (`overflow: visible`), as do soft shadows.
import * as k from "../kit/iso-kit.ts";

export interface Fit {
  P: k.Projection;
  height: number;
}

export function tightFit(points: k.Point3[], width: number, { azimuth = k.AZIMUTH, elevation = k.ELEVATION, pad = 0 } = {}): Fit {
  const unit: k.Projection = { origin: [0, 0], scale: 1, azimuth, elevation };
  const flat = points.map((p) => k.iso(p, unit));
  const xs = flat.map(([x]) => x);
  const ys = flat.map(([, y]) => y);
  const left = Math.min(...xs);
  const right = Math.max(...xs);
  const up = Math.min(...ys);
  const down = Math.max(...ys);
  const scale = (width - pad * 2) / (right - left);
  const height = Math.ceil((down - up) * scale + pad * 2);
  return { P: { origin: [pad - left * scale, pad - up * scale], scale, azimuth, elevation }, height };
}

/** A plan's rounded outline at height z: the true extremes of a rounded slab. */
export const outlineAt = (plan: k.Plan, z: number): k.Point3[] => k.roundedPlan(plan, 8).map(([x, y]): k.Point3 => [x, y, z]);
