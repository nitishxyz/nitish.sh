// From bunk.host's source: bunk-site/src/figures/rack.ts (commit 1750577).
// Changed for the miniature: the SVG is also exported on its own (rackSvg), without the plate.
// Fig 1, "The bunk". Static art, built once (at build time, into index.html).
// Painter's order, bottom to top, level by level: plate → the host Mac under the
// lower deck → each berth (back posts, runners, drawer with its guest, front
// posts) → upper rails → ladder → dial → the sky slot (a guest in the air is drawn
// last, so nothing in the frame can cover it while it drops or lifts away).
import * as k from "../kit/iso-kit.ts";
import {
  DECK_H,
  DECKS,
  DIAL,
  DIAL_FROM,
  DIAL_H,
  DIAL_R,
  DIAL_SPAN,
  DIAL_Z,
  DROP,
  FOOT_H,
  FRAME,
  GUEST,
  GUEST_GB,
  GUEST_H,
  HEIGHT,
  HOST,
  HOST_H,
  needleOf,
  OUT,
  P,
  PLATE,
  PLATE_H,
  POST_IN,
  POST_R,
  POST_TOP,
  RAM_GB,
  RESERVE_GB,
  RUNNER_H,
  TRAY,
  TRAY_H,
  trayTop,
  WIDTH,
} from "./rack.model.ts";

const at = (point: k.Point3) => k.iso(point, P);
const S = (paths: k.SolidPaths, style?: k.SolidStyle) => k.solidSvg(paths, style);
const L = (d: string, style?: k.LineStyle) => k.lineSvg(d, style);
const D = (points: k.Flat[], style?: Parameters<typeof k.dotsSvg>[1]) => k.dotsSvg(points, style);
const byDepth = (points: k.Plane[]) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

const X0 = FRAME.x + POST_IN;
const X1 = FRAME.x + FRAME.w - POST_IN;
const Y0 = FRAME.y + POST_IN;
const Y1 = FRAME.y + FRAME.d - POST_IN;
const BACK_POSTS: k.Plane[] = [
  [X0, Y0],
  [X1, Y0],
];
const FRONT_POSTS: k.Plane[] = [
  [X0, Y1],
  [X1, Y1],
];
const LADDER = { x0: -76, x1: -52, y: Y1 + POST_R + 5 };

/** A path in a face plane's own 2D coordinates (u along the face, v down). */
const rectPath = (u: number, v: number, w: number, h: number, r = 0) =>
  r > 0
    ? `M${u + r} ${v}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1 -${r} -${r}v-${h - 2 * r}a${r} ${r} 0 0 1 ${r} -${r}z`
    : `M${u} ${v}h${w}v${h}h${-w}z`;

function plate() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 24))) {
    out.push(S(k.cylinder(x, y, 7.5, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.8, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: "mid", inner: L(k.sideSeam(PLATE, -PLATE_H / 2, P, 8), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 6), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 11);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.3, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.55 }));
  // Footprint pads under the four posts.
  for (const [x, y] of [...BACK_POSTS, ...FRONT_POSTS]) {
    out.push(S(k.slabOf({ x: x - 8, y: y - 8, w: 16, d: 16, r: 2 }, 0, 1.4, P, 3, 0.4), { tone: "mid" }));
    out.push(D([at([x - 5, y - 5, 1.4]), at([x + 5, y + 5, 1.4]), at([x + 5, y - 5, 1.4]), at([x - 5, y + 5, 1.4])], { size: 0.4, tone: "lo" }));
  }
  // A ruler strip along the front edge, ticks every 4 (a major every 5th).
  const strip = { x: -116, y: PLATE.y + PLATE.d - 14, w: 94, d: 7, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const ticks = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 0.8, 0.6, [2, 3.6], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(D([at([strip.x + 2, strip.y + 3.5, 0.6]), at([strip.x + strip.w - 2, strip.y + 3.5, 0.6])], { size: 0.45 }));
  return out.join("");
}

/** One post from z0 to z1, with a faint seam ring a little above its foot. */
function post([x, y]: k.Plane, z0: number, z1: number) {
  return S(k.cylinder(x, y, POST_R, z0, z1 - z0, P, 24), { tone: "mid", crease: "none", inner: L(k.sideArc(x, y, POST_R, z0 + 3, P, 14), { tone: "faint" }) });
}

/** The host: the owner's Mac (a Mac mini) on the plate, under the lower berth. */
function host() {
  const out = [`<path class="iso-halo" d="${k.haloOf(HOST, 0, 2, P)}" style="filter:blur(5px)"/>`];
  const foot = k.insetPlan(HOST, 6);
  out.push(S(k.slabOf(foot, 0, 2, P, 8), { tone: "lo" }));
  out.push(S(k.slabOf(HOST, 2, HOST_H - 2, P, 10, 1.2), { tone: "hi", crease: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(HOST, 3), HOST_H, P, 10), { tone: "faint" }));
  // Front (+y face): two ports, the headphone jack and the status light.
  const face = HOST.y + HOST.d;
  const m = k.sideMatrix([HOST.x, face], HOST_H, P, "left");
  out.push(`<g transform="${m}">`);
  out.push(`<path class="iso-line" data-tone="lo" d="${rectPath(18, 20, 6, 2.4, 1.2)}${rectPath(28, 20, 6, 2.4, 1.2)}"/>`);
  out.push(`<circle class="iso-line" data-tone="lo" cx="40" cy="21.2" r="1.2"/>`);
  out.push(`</g>`);
  out.push(`<g data-part="host-led">${D([at([HOST.x + HOST.w - 14, face, HOST_H - 12])], { size: 0.9, tone: "hi" })}</g>`);
  // Power cable from the back corner down to the plate's edge.
  out.push(k.wireSvg(at([HOST.x + 8, HOST.y, 10]), at([HOST.x + 8, PLATE.y + 10, 0]), { tone: "lo", via: [at([HOST.x + 8, HOST.y - 8, 10]), at([HOST.x + 8, HOST.y - 8, 0])] }));
  return out.join("");
}

function deck(level: number) {
  const z = DECKS[level];
  const out = [S(k.slabOf(FRAME, z, DECK_H, P, 4, 0.6), { tone: "mid", inner: L(k.sideSeam(FRAME, z + DECK_H / 2, P, 4), { tone: "faint" }) })];
  out.push(L(k.planOutline(k.insetPlan(FRAME, 11), z + DECK_H, P, 4), { tone: "faint" }));
  // Collars where the posts pass through the deck.
  for (const [x, y] of byDepth([...BACK_POSTS, ...FRONT_POSTS])) {
    out.push(S(k.cylinder(x, y, POST_R + 1.6, z + DECK_H, 2.4, P, 24), { tone: "mid" }));
  }
  // Two runners the drawer slides on.
  for (const y of [TRAY.y + 8, TRAY.y + TRAY.d - 14]) {
    const plan = { x: FRAME.x + 14, y, w: FRAME.w - 22, d: 6, r: 1 };
    out.push(S(k.slabOf(plan, z + DECK_H, RUNNER_H, P, 3, 0.3), { tone: "mid" }));
    out.push(D([at([plan.x + 4, y + 3, z + DECK_H + RUNNER_H]), at([plan.x + plan.w - 4, y + 3, z + DECK_H + RUNNER_H])], { size: 0.4 }));
  }
  return out.join("");
}

/** The headboard at the −x end of a berth: a panel between the two end posts. */
function headboard(level: number) {
  const z0 = DECKS[level] + DECK_H + 2.4;
  const z1 = level === 0 ? DECKS[1] - 4 : DECKS[1] + DECK_H + 44;
  const plan = { x: X0 - 1.6, y: Y0 + POST_R, w: 3.2, d: Y1 - Y0 - POST_R * 2, r: 0.8 };
  return S(k.slabOf(plan, z0, z1 - z0, P, 2, 0.4), { tone: "mid" });
}

/** A guest: a smaller Mac with a vent grid and a status light, built at its berth origin. */
function guest(id: string, z: number, lit = false, gone = false) {
  const out = [`<path class="iso-halo" d="${k.haloOf(k.insetPlan(GUEST, 4), z, 0.1, P)}" style="filter:blur(4px)"/>`];
  out.push(S(k.slabOf(GUEST, z, GUEST_H, P, 10, 1), { tone: "hi", crease: "lo", className: "g-body", lit }));
  out.push(L(k.planOutline(k.insetPlan(GUEST, 4), z + GUEST_H, P, 10), { tone: "faint" }));
  out.push(D(k.dotGrid(GUEST.x + 14, GUEST.y + 12, 9, 3, 3.4, z + GUEST_H, P), { size: 0.42, tone: "lo" }));
  // Status light: dark while it boots or waits, lit while it runs.
  const led = [GUEST.x + GUEST.w - 12, GUEST.y + GUEST.d - 12] as const;
  out.push(S(k.cylinder(led[0], led[1], 3, z + GUEST_H, 1.2, P, 18), { tone: "mid", className: "g-led", lit }));
  out.push(`<g class="g-glow">${D([at([led[0], led[1], z + GUEST_H + 1.2])], { size: 1.3, tone: "hi" })}</g>`);
  // Front (+x face): an engraved model line and a port.
  const m = k.sideMatrix([GUEST.x + GUEST.w, GUEST.y + GUEST.d], z + GUEST_H, P, "right");
  out.push(`<g transform="${m}"><path class="iso-line" data-tone="faint" d="${rectPath(GUEST.d - 26, 13, 6, 2.2, 1.1)}"/></g>`);
  return `<g data-guest="${id}"${lit ? " data-on" : ""}${gone ? " data-gone" : ""}>${out.join("")}</g>`;
}

/** A drawer (tray, lips, front plate with a pull and a card holder) and its guest. */
function drawer(level: number) {
  const z = DECKS[level] + DECK_H + RUNNER_H;
  const out = [S(k.slabOf(TRAY, z, TRAY_H, P, 4, 0.4), { tone: "mid" })];
  for (const y of [TRAY.y, TRAY.y + TRAY.d - 3]) {
    out.push(S(k.slabOf({ x: TRAY.x, y, w: TRAY.w, d: 3, r: 0.8 }, z + TRAY_H, 4, P, 2, 0.3), { tone: "mid" }));
  }
  // The prerendered state: the lower berth has a running guest, the upper one is free.
  out.push(guest(`berth-${level}`, trayTop(level), level === 0, level === 1));
  // The front plate on the +x end, with a pull and a card holder.
  const fx = TRAY.x + TRAY.w;
  const front = { x: fx, y: TRAY.y - 2, w: 4, d: TRAY.d + 4, r: 1 };
  const frontH = 18;
  out.push(S(k.slabOf(front, z - 1, frontH, P, 2, 0.5), { tone: "mid", inner: L(k.sideSeam(front, z + 4, P, 2), { tone: "faint" }) }));
  const mf = k.sideMatrix([fx + 4, front.y + front.d], z - 1 + frontH, P, "right");
  out.push(`<g transform="${mf}"><path class="iso-line" data-tone="lo" d="${rectPath(10, 4, 26, 9, 1.2)}"/><path class="iso-line" data-tone="faint" data-free="" d="M13 7.4h14M13 9.8h9"/></g>`);
  out.push(D([at([fx + 4, front.y + front.d - 6, z + frontH - 4]), at([fx + 4, front.y + 6, z + frontH - 4])], { size: 0.45 }));
  const pull = { y0: front.y + 30, y1: front.y + front.d - 46 };
  for (const y of [pull.y0, pull.y1]) out.push(S(k.slabOf({ x: fx + 4, y: y - 1.6, w: 5, d: 3.2, r: 0.8 }, z + 6, 3.4, P, 2), { tone: "mid", crease: "none" }));
  out.push(S(k.slabOf({ x: fx + 9, y: pull.y0 - 2.4, w: 3.2, d: pull.y1 - pull.y0 + 4.8, r: 1.4 }, z + 5.4, 4.6, P, 3, 0.4), { tone: "hi", crease: "lo" }));
  return `<g data-part="drawer-${level}">${out.join("")}</g>`;
}

function rails() {
  const out: string[] = [];
  const z = DECKS[1] + DECK_H;
  // Back guard rails, post to post.
  for (const zr of [z + 26, z + 46]) out.push(S(k.slabOf({ x: X0 + POST_R, y: Y0 - 1.6, w: X1 - X0 - POST_R * 2, d: 3.2, r: 0.8 }, zr, 3.2, P, 2, 0.3), { tone: "mid" }));
  return out.join("");
}

function frontRails() {
  const out: string[] = [];
  const z = DECKS[1] + DECK_H;
  // The front guard rail leaves a gap at the ladder.
  const from = LADDER.x1 + 8;
  for (const zr of [z + 26, z + 46]) out.push(S(k.slabOf({ x: from, y: Y1 - 1.6, w: X1 - POST_R - from, d: 3.2, r: 0.8 }, zr, 3.2, P, 2, 0.3), { tone: "mid" }));
  // A short stile where the rail ends.
  out.push(S(k.cylinder(from, Y1, 2.2, z + 2.4, 48, P, 16), { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(from, Y1, 2.8, z + 49.6, 1.6, P, 16), { tone: "mid" }));
  return out.join("");
}

function ladder() {
  const out: string[] = [];
  const top = DECKS[1] + DECK_H + 30;
  const y = LADDER.y;
  out.push(S(k.slabOf({ x: LADDER.x0 - 4, y: y - 4, w: LADDER.x1 - LADDER.x0 + 8, d: 8, r: 1.4 }, 0, 1.2, P, 3, 0.3), { tone: "lo" }));
  out.push(S(k.cylinder(LADDER.x0, y, 2.2, 1.2, top - 1.2, P, 16), { tone: "mid", crease: "none" }));
  for (let z = 22; z < top - 8; z += 22) {
    out.push(S(k.slabOf({ x: LADDER.x0 + 1.6, y: y - 1.6, w: LADDER.x1 - LADDER.x0 - 3.2, d: 3.2, r: 1.2 }, z, 2.6, P, 3), { tone: "mid", crease: "none" }));
  }
  out.push(S(k.cylinder(LADDER.x1, y, 2.2, 1.2, top - 1.2, P, 16), { tone: "mid", crease: "none" }));
  // Hooks over the upper deck's edge.
  for (const x of [LADDER.x0, LADDER.x1]) {
    out.push(S(k.slabOf({ x: x - 1.6, y: Y1 + 1, w: 3.2, d: y - Y1 - 1, r: 0.8 }, DECKS[1] + DECK_H - 1, 3, P, 2), { tone: "mid", crease: "none" }));
    out.push(S(k.cylinder(x, y, 2.9, top, 1.8, P, 16), { tone: "mid" }));
  }
  return out.join("");
}

function dial() {
  const out: string[] = [];
  const [x, y] = DIAL;
  const top = DIAL_Z + DIAL_H;
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: x - DIAL_R, y: y - DIAL_R, w: DIAL_R * 2, d: DIAL_R * 2, r: DIAL_R }, 0, 1, P)}" style="filter:blur(4px)"/>`);
  out.push(S(k.cylinder(x, y, DIAL_R + 1.6, DIAL_Z, 2, P, 48), { tone: "lo" }));
  out.push(S(k.cylinder(x, y, DIAL_R, DIAL_Z + 2, DIAL_H - 2, P, 64, 0.8), { tone: "hi", crease: "lo" }));
  out.push(L(k.knurl(x, y, DIAL_R, top - 2.6, top, 72, P, 0.3), { tone: "lo" }));
  out.push(L(k.sideArc(x, y, DIAL_R, top - 2.6, P, 40), { tone: "faint" }));
  out.push(L(k.ring(x, y, DIAL_R - 2, top, P, 64), { tone: "lo" }));
  // One tick per GB over 270°, a major every 6 GB.
  const ticks = k.radialTicks(x, y, DIAL_R - 2.4, RAM_GB, 6, top, [1.1, 2.4], P, DIAL_FROM, DIAL_SPAN * (RAM_GB / (RAM_GB - 0.0001)));
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  // The owner's reserve: a lit arc over the first 6 GB.
  const reserve: k.Plane[] = [];
  for (let i = 0; i <= 12; i++) {
    const a = DIAL_FROM + (DIAL_SPAN * RESERVE_GB * i) / RAM_GB / 12;
    reserve.push([x + Math.sin(a) * (DIAL_R - 4.8), y - Math.cos(a) * (DIAL_R - 4.8)]);
  }
  out.push(L(k.onTop(reserve, top, P), { tone: "mid", className: "r-reserve" }));
  out.push(L(k.ring(x, y, 1.5, top, P, 16), { tone: "mid" }));
  out.push(`<path data-part="needle" class="iso-line" data-tone="lit" data-free="start" d="${needleOf(RESERVE_GB + GUEST_GB)}" style="stroke-width:1.1"/>`);
  out.push(D([at([x, y, top + 0.2])], { size: 0.7, tone: "hi" }));
  // A label plate beside the dial, three rule lines.
  const lab = { x: x + 26, y: y - 7, w: 30, d: 14, r: 1.2 };
  out.push(S(k.slabOf(lab, 0, 0.8, P, 3), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(lab, 1.4), 0.8, P, 3), { tone: "faint" }));
  out.push(L(k.lineOnTop([lab.x + 4, lab.y + 4.4], [lab.x + 20, lab.y + 4.4], 0.8, P) + k.lineOnTop([lab.x + 4, lab.y + 7.4], [lab.x + 25, lab.y + 7.4], 0.8, P) + k.lineOnTop([lab.x + 4, lab.y + 10.4], [lab.x + 14, lab.y + 10.4], 0.8, P), { tone: "lo", free: true }));
  return out.join("");
}

/** Guests in the air (dropping into an open drawer, lifting away, or turned away), drawn last. */
function sky() {
  return [0, 1, 2]
    .map((slot) => `<g data-part="sky-${slot}">${guest(`sky-${slot}`, 0, false, true)}</g>`)
    .join("");
}

/** The figure's SVG alone (the miniature shows it without the plate and its readout). */
export function rackSvg() {
  const body: string[] = [plate()];
  // Level 0: the host under the lower deck.
  for (const p of BACK_POSTS) body.push(post(p, 1.4, DECKS[0]));
  body.push(host());
  for (const p of FRONT_POSTS) body.push(post(p, 1.4, DECKS[0]));
  // The berths.
  for (const level of [0, 1]) {
    const z0 = DECKS[level] + DECK_H + 2.4;
    const z1 = level === 0 ? DECKS[1] : POST_TOP;
    body.push(deck(level));
    for (const p of BACK_POSTS) body.push(post(p, z0, z1));
    body.push(headboard(level));
    if (level === 1) body.push(rails());
    body.push(drawer(level));
    for (const p of FRONT_POSTS) body.push(post(p, z0, z1));
    if (level === 1) body.push(frontRails());
  }
  // Ball caps on the posts.
  for (const [x, y] of byDepth([...BACK_POSTS, ...FRONT_POSTS])) {
    body.push(S(k.cylinder(x, y, POST_R + 1, POST_TOP, 3, P, 24, 0.4), { tone: "mid" }));
  }
  body.push(ladder(), dial(), sky());

  return k.figureSvg({
    width: WIDTH,
    height: HEIGHT,
    label:
      "An owner's Mac on a plate, under a two-berth bunk frame with a ladder. Each berth is a drawer that holds one guest Mac, a virtual machine. A dial on the plate shows the Mac's memory: the owner's 6 GB reserve plus 8 GB per guest. When someone asks for a machine, a drawer opens, a guest drops in and its light comes on; when both berths are taken, a third request is turned away to another Mac.",
    body,
  });
}

export function rack() {
  const svg = rackSvg();
  return k.plateHtml({
    fig: "Fig 1",
    title: "",
    readout: `b_7f3k2abc running · 1 berth free · ${RESERVE_GB + GUEST_GB} of ${RAM_GB} GB`,
    body: `<div class="iso-stage" data-figure="rack" tabindex="0" role="button" aria-label="The bunk: an owner's Mac with two berths for guest machines. Press Enter or click to step through renting and ending machines.">${svg}</div>`,
  });
}

