/**
 * Rigged vector chibi.
 *
 * The character is built from flat SVG shapes (head, hair, hoodie, arms, legs,
 * shoes) with real joints. Arms and legs use 2-bone IK, so every pose is just
 * a set of hand/foot targets plus a few body values. The rig eases its current
 * state toward the target every frame, so any pose blends smoothly into any
 * other. Movement poses (run, rope, skate) are procedural cycles driven by a
 * phase (distance travelled) and time.
 *
 * Character space: origin at the feet on the ground, y grows downward (SVG),
 * facing +x. The figure is ~255 units tall.
 */

type V = { x: number; y: number };
const v = (x: number, y: number): V => ({ x, y });

export type Face = "smile" | "open" | "happy" | "focus";
export type PoseName =
  | "stand" | "wave" | "point" | "hammer" | "read" | "sit"
  | "run" | "skate" | "rope" | "hop";

interface Target {
  hipY: number; // hip height (negative = up)
  tilt: number; // torso lean, degrees
  head: number; // extra head tilt, degrees
  bob: number; // whole-body vertical offset
  lean: number; // whole-body rotation around the feet, degrees
  hl: V; hr: V; // hand targets (l = back arm, r = front arm)
  fl: V; fr: V; // ankle targets
  kneeOut: number; // 0 = knees bend forward, 1 = knees bend outward
  lBack: boolean; // draw back arm behind the torso
  board: number; hammer: number; book: number; rope: number; // prop visibility 0–1
  face: Face;
}

const C = {
  skin: "#f6c9a2", skinShade: "#e3a982",
  hair: "#5b3524", hairShade: "#3f2418", hairGloss: "#8c5c45",
  hood: "#e8412c", hoodShade: "#c5301d", hoodDark: "#a92716",
  jeans: "#2f62d6", jeansShade: "#2249ad", cuff: "#7da4f0",
  shoe: "#e8412c", sole: "#ffffff", shoeAccent: "#2556d9", shoeSun: "#f5b82e",
  ink: "#1b1717", cheek: "#f4917f", rope: "#e0231f", ropeDark: "#a8160f",
};

/** Rope thickness in character units (the page rope is drawn to match). */
export const ROPE_UNITS = 7;
/** Point on the character the trail runs through (character units). */
export const ANCHOR_Y = -120;
/** svg viewBox in character units. */
const VB = { x: -140, y: -280, w: 280, h: 300 };

const ARM = [26, 25];
const LEG = [25, 25];
const ANKLE_GROUND = -11; // ankle height when standing on the ground

// ─── Poses ─────────────────────────────────────────────────────────────

const base = (): Target => ({
  hipY: -60, tilt: 0, head: 0, bob: 0, lean: 0,
  hl: v(-38, -66), hr: v(38, -66),
  fl: v(-19, ANKLE_GROUND), fr: v(21, ANKLE_GROUND),
  kneeOut: 1, lBack: false,
  board: 0, hammer: 0, book: 0, rope: 0,
  face: "smile",
});

type PoseFn = (t: number, ph: number) => Target;

const POSES: Record<PoseName, PoseFn> = {
  stand: (t) => ({ ...base(), bob: Math.sin(t * 2) * 1 }),

  wave: (t) => ({
    ...base(),
    face: "open",
    head: Math.sin(t * 2.2) * 3,
    tilt: -3,
    hr: v(72 + Math.sin(t * 9) * 8, -152 + Math.cos(t * 9) * 3),
    hl: v(-30, -64),
    bob: Math.sin(t * 2) * 1,
  }),

  point: (t) => ({
    ...base(),
    face: "open",
    tilt: 4,
    head: 4,
    hr: v(80 + Math.sin(t * 4) * 3, -112),
    hl: v(10, -88),
    fl: v(-18, ANKLE_GROUND), fr: v(20, ANKLE_GROUND),
    bob: Math.sin(t * 2) * 1,
  }),

  hammer: (t) => {
    // quick strike down, slower lift
    const cyc = (t * 1.25) % 1;
    const k = cyc < 0.3 ? easeIn(cyc / 0.3) : 1 - easeInOut((cyc - 0.3) / 0.7);
    const a = lerp(-115, 25, k) * (Math.PI / 180);
    const sh = v(26, -108);
    return {
      ...base(),
      face: "focus",
      hipY: -55,
      tilt: lerp(-6, 10, k),
      head: lerp(-4, 6, k),
      hr: v(sh.x + 42 * Math.cos(a), sh.y + 42 * Math.sin(a)),
      hl: v(-26, -72),
      fl: v(-20, ANKLE_GROUND), fr: v(22, ANKLE_GROUND),
      hammer: 1,
      bob: k > 0.95 ? 1.5 : 0,
    };
  },

  read: (t) => ({
    ...base(),
    face: "smile",
    hipY: -24,
    head: 7 + Math.sin(t * 1.3) * 2,
    hl: v(-31, -78), hr: v(31, -78),
    fl: v(-17, -12), fr: v(19, -12),
    kneeOut: 1,
    book: 1,
    bob: Math.sin(t * 1.6) * 0.8,
  }),

  sit: (t) => ({
    ...base(),
    face: "open",
    hipY: -26,
    tilt: -6,
    head: Math.sin(t * 2) * 3,
    hl: v(-34, -30),
    hr: v(50 + Math.sin(t * 9) * 12, -150),
    fl: v(30, -12 + Math.max(0, Math.sin(t * 3)) * -6),
    fr: v(40, -14 + Math.max(0, Math.sin(t * 3 + 2)) * -6),
    kneeOut: 0,
    lBack: true,
  }),

  run: (_t, ph) => {
    const s = Math.sin(ph);
    const c = Math.cos(ph);
    return {
      ...base(),
      face: "open",
      hipY: -57,
      tilt: 10,
      head: -3,
      fl: v(2 + 24 * s, ANKLE_GROUND - Math.max(0, c) * 18),
      fr: v(2 - 24 * s, ANKLE_GROUND - Math.max(0, -c) * 18),
      hl: v(-6 - 24 * s, -84 + Math.abs(s) * -8),
      hr: v(10 + 24 * s, -84 + Math.abs(s) * -8),
      kneeOut: 0,
      lBack: true,
      bob: -Math.abs(c) * 6,
    };
  },

  skate: (t) => ({
    ...base(),
    face: "open",
    hipY: -66,
    tilt: 4 + Math.sin(t * 2.4) * 2,
    head: -2,
    fl: v(-22, -24), fr: v(24, -24),
    hl: v(-62, -112 + Math.sin(t * 3) * 6),
    hr: v(64, -104 - Math.sin(t * 3) * 6),
    board: 1,
    bob: Math.sin(t * 20) * 0.6,
  }),

  rope: (_t, ph) => {
    const s = Math.sin(ph);
    return {
      ...base(),
      face: "smile",
      hipY: -60,
      head: 0,
      // rope runs behind the head, in front of the body: hands grip it at the chest
      hl: v(-2, -114 + 11 * s),
      hr: v(2, -114 - 11 * s),
      fl: v(-4, -30 + 6 * s),
      fr: v(6, -16 - 6 * s),
      kneeOut: 1,
      rope: 1,
      bob: Math.abs(s) * 2,
    };
  },

  hop: () => ({
    ...base(),
    face: "happy",
    hipY: -66,
    hl: v(-62, -146), hr: v(62, -146),
    fl: v(-12, -36), fr: v(14, -40),
    kneeOut: 1,
  }),
};

// ─── Maths ─────────────────────────────────────────────────────────────

function lerp(a: number, b: number, k: number) { return a + (b - a) * k; }
function easeIn(k: number) { return k * k * k; }
function easeInOut(k: number) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
function rot(p: V, c: V, deg: number): V {
  const a = (deg * Math.PI) / 180;
  const dx = p.x - c.x, dy = p.y - c.y;
  return v(c.x + dx * Math.cos(a) - dy * Math.sin(a), c.y + dx * Math.sin(a) + dy * Math.cos(a));
}
/** 2-bone IK. bend: +1 / −1 picks which side the joint bends to. */
function ik(o: V, t: V, l1: number, l2: number, bend: number) {
  const dx = t.x - o.x, dy = t.y - o.y;
  const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
  const a = Math.atan2(dy, dx);
  const c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const a1 = a - bend * Math.acos(Math.max(-1, Math.min(1, c)));
  return {
    mid: v(o.x + l1 * Math.cos(a1), o.y + l1 * Math.sin(a1)),
    end: v(o.x + d * Math.cos(a), o.y + d * Math.sin(a)),
  };
}
const f = (n: number) => n.toFixed(2);
const pts = (...p: V[]) => "M " + p.map((q) => `${f(q.x)} ${f(q.y)}`).join(" L ");

// ─── Markup ────────────────────────────────────────────────────────────

let uid = 0;

function markup(id: string) {
  const limb = (k: string, col: string, shade: string, w: number) =>
    `<path data-k="${k}-s" stroke="${shade}" stroke-width="${w}" transform="translate(2 2.5)"/>` +
    `<path data-k="${k}" stroke="${col}" stroke-width="${w}"/>`;
  const shoe = (k: string) => `
    <g data-k="${k}">
      <rect x="-12" y="-13" width="24" height="8" rx="4" fill="${C.cuff}"/>
      <path d="M -12 2 Q -12 -10 0 -10 L 4 -10 Q 17 -9 17 3 L 17 7 L -12 7 Z" fill="${C.shoe}"/>
      <circle cx="6" cy="-1" r="3.6" fill="${C.shoeAccent}"/>
      <circle cx="-4" cy="0" r="2.4" fill="${C.shoeSun}"/>
      <rect x="-13" y="5" width="31" height="6" rx="3" fill="${C.sole}"/>
      <rect x="-13" y="9" width="31" height="2.5" rx="1.25" fill="${C.shoeAccent}" opacity=".9"/>
    </g>`;
  const arm = (k: string) => `
    <g data-k="${k}">
      ${limb(`${k}-limb`, C.hood, C.hoodShade, 17)}
      <path data-k="${k}-cuff" stroke="${C.hoodShade}" stroke-width="18"/>
      <circle data-k="${k}-hand-s" r="9.5" fill="${C.skinShade}" transform="translate(1.5 2)"/>
      <circle data-k="${k}-hand" r="9.5" fill="${C.skin}"/>
    </g>`;

  return `
<svg viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" xmlns="http://www.w3.org/2000/svg" overflow="visible"
     stroke-linecap="round" stroke-linejoin="round" fill="none">
  <defs>
    <pattern id="${id}-rope" patternUnits="userSpaceOnUse" width="${ROPE_UNITS}" height="${ROPE_UNITS * 0.9}" x="${-ROPE_UNITS / 2}">
      <rect width="${ROPE_UNITS}" height="${ROPE_UNITS * 0.9}" fill="${C.rope}"/>
      <path d="M 0 ${ROPE_UNITS * 0.9} L ${ROPE_UNITS} 0" stroke="${C.ropeDark}" stroke-width="${ROPE_UNITS * 0.28}" stroke-linecap="square"/>
    </pattern>
  </defs>
  <g data-k="root">
    <g data-k="board" opacity="0">
      <rect x="-44" y="-15" width="88" height="8" rx="4" fill="${C.shoeAccent}"/>
      <rect x="-40" y="-15" width="80" height="3" rx="1.5" fill="#5f87ea"/>
      <circle cx="-28" cy="-2" r="5.5" fill="${C.shoeSun}"/><circle cx="28" cy="-2" r="5.5" fill="${C.shoeSun}"/>
    </g>

    <g data-k="legs">
      ${limb("legL", C.jeans, C.jeansShade, 21)}
      ${limb("legR", C.jeans, C.jeansShade, 21)}
      ${shoe("shoeL")}
      ${shoe("shoeR")}
    </g>

    <g data-k="backLayer">${arm("armL")}</g>

    <g data-k="torso">
      <rect x="-23" y="-9" width="46" height="19" rx="9.5" fill="${C.jeans}"/>
      <ellipse cx="0" cy="-60" rx="31" ry="12" fill="${C.hoodDark}"/>
      <rect x="-33" y="-62" width="70" height="70" rx="21" fill="${C.hoodShade}"/>
      <rect x="-35" y="-64" width="70" height="70" rx="21" fill="${C.hood}"/>
      <rect x="-19" y="-24" width="38" height="17" rx="7" fill="${C.hoodShade}"/>
      <path d="M -8 -56 L -10 -36 M 8 -56 L 10 -36" stroke="#f4d9cf" stroke-width="2.6"/>
      <circle cx="-10" cy="-34" r="2.6" fill="#f4d9cf"/><circle cx="10" cy="-34" r="2.6" fill="#f4d9cf"/>
    </g>

    <rect data-k="rope" x="${-ROPE_UNITS / 2}" y="-268" width="${ROPE_UNITS}" height="268" fill="url(#${id}-rope)" opacity="0"/>

    <g data-k="head">
      <circle cx="-60" cy="-44" r="12" fill="${C.skin}"/><circle cx="-61" cy="-44" r="5.5" fill="${C.skinShade}"/>
      <circle cx="60" cy="-44" r="12" fill="${C.skin}"/><circle cx="61" cy="-44" r="5.5" fill="${C.skinShade}"/>
      <rect x="-59" y="-97" width="124" height="100" rx="30" fill="${C.skinShade}"/>
      <rect x="-62" y="-100" width="124" height="100" rx="30" fill="${C.skin}"/>
      <g data-k="face">
        <ellipse cx="-38" cy="-24" rx="8" ry="5" fill="${C.cheek}" opacity=".45"/>
        <ellipse cx="38" cy="-24" rx="8" ry="5" fill="${C.cheek}" opacity=".45"/>
        <g data-k="eyes">
          <g data-k="eyeOpen">
            <g data-k="eyeL" transform="translate(-25 -46)">
              <ellipse rx="10.5" ry="13" fill="${C.ink}"/><circle cx="-3" cy="-5" r="3.8" fill="#fff"/><circle cx="3" cy="4" r="1.7" fill="#fff"/>
            </g>
            <g data-k="eyeR" transform="translate(25 -46)">
              <ellipse rx="10.5" ry="13" fill="${C.ink}"/><circle cx="-3" cy="-5" r="3.8" fill="#fff"/><circle cx="3" cy="4" r="1.7" fill="#fff"/>
            </g>
          </g>
          <g data-k="eyeHappy" stroke="${C.ink}" stroke-width="5" display="none">
            <path d="M -35 -44 Q -25 -56 -15 -44"/><path d="M 15 -44 Q 25 -56 35 -44"/>
          </g>
          <g data-k="eyeFocus" display="none">
            <ellipse cx="-25" cy="-44" rx="10" ry="9" fill="${C.ink}"/><ellipse cx="25" cy="-44" rx="10" ry="9" fill="${C.ink}"/>
            <circle cx="-28" cy="-47" r="3" fill="#fff"/><circle cx="22" cy="-47" r="3" fill="#fff"/>
            <path d="M -36 -60 L -15 -55 M 36 -60 L 15 -55" stroke="${C.hairShade}" stroke-width="4.5"/>
          </g>
        </g>
        <path data-k="mSmile" d="M -8 -24 Q 0 -16 8 -24" stroke="${C.ink}" stroke-width="3.2"/>
        <g data-k="mOpen" display="none">
          <path d="M -10 -27 Q 0 -27 10 -27 Q 9 -12 0 -12 Q -9 -12 -10 -27 Z" fill="#4a1d16"/>
          <path d="M -6 -16 Q 0 -20 6 -16 Q 4 -12 0 -12 Q -4 -12 -6 -16 Z" fill="#f0705f"/>
        </g>
        <path data-k="mFocus" d="M -7 -21 L 7 -23" stroke="${C.ink}" stroke-width="3.2" display="none"/>
      </g>
      <path d="M -66 -50 C -78 -82 -72 -116 -46 -130 C -34 -146 -14 -156 6 -152
               C 22 -164 52 -166 70 -150 C 80 -142 86 -132 84 -122 C 88 -104 80 -90 72 -80
               C 74 -70 72 -60 66 -50 C 62 -66 56 -76 46 -82 Q 40 -72 28 -76 Q 22 -88 8 -84
               Q -2 -76 -16 -82 Q -26 -90 -40 -82 Q -54 -74 -66 -50 Z" fill="${C.hairShade}" transform="translate(2.5 3)"/>
      <path d="M -66 -50 C -78 -82 -72 -116 -46 -130 C -34 -146 -14 -156 6 -152
               C 22 -164 52 -166 70 -150 C 80 -142 86 -132 84 -122 C 88 -104 80 -90 72 -80
               C 74 -70 72 -60 66 -50 C 62 -66 56 -76 46 -82 Q 40 -72 28 -76 Q 22 -88 8 -84
               Q -2 -76 -16 -82 Q -26 -90 -40 -82 Q -54 -74 -66 -50 Z" fill="${C.hair}"/>
      <path d="M 20 -142 C 44 -152 66 -144 74 -126" stroke="${C.hairShade}" stroke-width="4" opacity=".35"/>
      <ellipse cx="34" cy="-142" rx="16" ry="6" fill="${C.hairGloss}" opacity=".85" transform="rotate(-12 34 -142)"/>
      <ellipse cx="-40" cy="-68" rx="9" ry="4" fill="#fff" opacity=".3"/>
    </g>


    <g data-k="book" opacity="0">
      <path d="M 0 -6 L -26 -12 L -26 16 L 0 22 Z" fill="#2f9e6a"/>
      <path d="M 0 -6 L 26 -12 L 26 16 L 0 22 Z" fill="#3fbf8a"/>
      <path d="M 0 -4 L -22 -9 L -22 14 L 0 19 Z M 0 -4 L 22 -9 L 22 14 L 0 19 Z" fill="#fbf6ea" transform="translate(0 -3)"/>
    </g>

    <g data-k="frontLayer">
      ${arm("armR")}
      <g data-k="hammer" opacity="0">
        <path data-k="hammer-handle" stroke="#a5683e" stroke-width="7"/>
        <g data-k="hammer-head"><rect x="-11" y="-19" width="22" height="38" rx="6" fill="#8f97a3"/><rect x="-11" y="-19" width="8" height="38" rx="4" fill="#b9c0ca"/></g>
      </g>
    </g>
  </g>
</svg>`;
}

// ─── Rig ───────────────────────────────────────────────────────────────

export class Chibi {
  readonly el: SVGSVGElement;
  pose: PoseName = "stand";
  phase = 0;
  flip = false;
  extraLean = 0;
  extraBob = 0;
  /** Top of the rope prop in character units (clip it at the peg it hangs from). */
  ropeTop = -268;

  private cur: Target;
  private q: Record<string, SVGElement> = {};
  private face: Face | null = null;
  private t = Math.random() * 10;
  private nextBlink = 2 + Math.random() * 3;
  private lBack: boolean | null = null;

  constructor(container: HTMLElement, pose: PoseName = "stand") {
    container.insertAdjacentHTML("beforeend", markup(`chibi${uid++}`));
    this.el = container.lastElementChild as SVGSVGElement;
    this.el.querySelectorAll<SVGElement>("[data-k]").forEach((n) => (this.q[n.dataset.k!] = n));
    this.pose = pose;
    this.cur = POSES[pose](this.t, 0);
    this.draw();
  }

  /** Size the svg so the character is `px` tall. */
  static box(px: number) {
    const s = px / 255;
    return { s, w: VB.w * s, h: VB.h * s, ax: -VB.x * s, ay: (ANCHOR_Y - VB.y) * s };
  }

  update(dt: number) {
    this.t += dt;
    const tgt = POSES[this.pose](this.t, this.phase);
    const k = 1 - Math.exp(-dt * 13);
    const c = this.cur;
    for (const key of ["hipY", "tilt", "head", "bob", "lean", "kneeOut", "board", "hammer", "book", "rope"] as const) {
      c[key] += (tgt[key] - c[key]) * k;
    }
    for (const key of ["hl", "hr", "fl", "fr"] as const) {
      c[key] = v(c[key].x + (tgt[key].x - c[key].x) * k, c[key].y + (tgt[key].y - c[key].y) * k);
    }
    c.face = tgt.face;
    c.lBack = tgt.lBack;
    this.draw();
  }

  private draw() {
    const c = this.cur;
    const q = this.q;

    q.root.setAttribute(
      "transform",
      `translate(0 ${f(c.bob + this.extraBob)}) rotate(${f(c.lean + this.extraLean)}) scale(${this.flip ? -1 : 1} 1)`,
    );

    const hip = v(0, c.hipY);
    q.torso.setAttribute("transform", `translate(0 ${f(c.hipY)}) rotate(${f(c.tilt)})`);
    const neck = rot(v(0, c.hipY - 62), hip, c.tilt);
    q.head.setAttribute("transform", `translate(${f(neck.x)} ${f(neck.y)}) rotate(${f(c.tilt + c.head)})`);

    // legs
    const legs: [string, V, V, number][] = [
      ["L", rot(v(-14, c.hipY), hip, c.tilt), c.fl, -1],
      ["R", rot(v(14, c.hipY), hip, c.tilt), c.fr, 1],
    ];
    for (const [s, o, t, side] of legs) {
      const bend = lerp(1, side, c.kneeOut); // forward (+1) → outward (side)
      const { mid, end } = ik(o, t, LEG[0], LEG[1], bend);
      const d = pts(o, mid, end);
      q[`leg${s}`].setAttribute("d", d);
      q[`leg${s}-s`].setAttribute("d", d);
      q[`shoe${s}`].setAttribute("transform", `translate(${f(end.x)} ${f(end.y)})`);
    }

    // arms
    const arms: [string, V, V, number][] = [
      ["L", rot(v(-29, c.hipY - 51), hip, c.tilt), c.hl, -1],
      ["R", rot(v(29, c.hipY - 51), hip, c.tilt), c.hr, 1],
    ];
    let handR = v(0, 0), elbowR = v(0, 0);
    for (const [s, o, t, side] of arms) {
      const { mid, end } = ik(o, t, ARM[0], ARM[1], side);
      const d = pts(o, mid, end);
      q[`arm${s}-limb`].setAttribute("d", d);
      q[`arm${s}-limb-s`].setAttribute("d", d);
      const along = (k: number) => v(mid.x + (end.x - mid.x) * k, mid.y + (end.y - mid.y) * k);
      q[`arm${s}-cuff`].setAttribute("d", pts(along(0.55), along(0.72)));
      const tr = `translate(${f(end.x)} ${f(end.y)})`;
      q[`arm${s}-hand`].setAttribute("transform", tr);
      q[`arm${s}-hand-s`].setAttribute("transform", `translate(${f(end.x + 1.5)} ${f(end.y + 2)})`);
      if (s === "R") { handR = end; elbowR = mid; }
    }
    if (this.lBack !== c.lBack) {
      this.lBack = c.lBack;
      (c.lBack ? q.backLayer : q.frontLayer).prepend(q.armL);
    }

    // props
    q.board.setAttribute("opacity", f(c.board));
    q.rope.setAttribute("opacity", f(Math.max(0, Math.min(1, c.rope * 1.5 - 0.3))));
    const rTop = Math.min(0, Math.max(-268, this.ropeTop - c.bob - this.extraBob));
    q.rope.setAttribute("y", f(rTop));
    q.rope.setAttribute("height", f(-rTop));
    const mid = v((c.hl.x + c.hr.x) / 2, (c.hl.y + c.hr.y) / 2 - 4);
    q.book.setAttribute("opacity", f(c.book));
    q.book.setAttribute("transform", `translate(${f(mid.x)} ${f(mid.y)}) scale(${f(0.8 + 0.5 * c.book)})`);
    q.hammer.setAttribute("opacity", f(c.hammer));
    if (c.hammer > 0.01) {
      const dir = Math.atan2(handR.y - elbowR.y, handR.x - elbowR.x);
      const tip = v(handR.x + Math.cos(dir) * 40, handR.y + Math.sin(dir) * 40);
      q["hammer-handle"].setAttribute("d", pts(v(handR.x - Math.cos(dir) * 6, handR.y - Math.sin(dir) * 6), tip));
      q["hammer-head"].setAttribute("transform", `translate(${f(tip.x)} ${f(tip.y)}) rotate(${f((dir * 180) / Math.PI)})`);
    }

    // face
    if (this.face !== c.face) {
      this.face = c.face;
      const show = (k: string, on: boolean) => q[k].setAttribute("display", on ? "inline" : "none");
      show("eyeOpen", c.face === "smile" || c.face === "open");
      show("eyeHappy", c.face === "happy");
      show("eyeFocus", c.face === "focus");
      show("mSmile", c.face === "smile" || c.face === "happy");
      show("mOpen", c.face === "open");
      show("mFocus", c.face === "focus");
    }
    q.face.setAttribute("transform", "translate(5 0)"); // look toward facing side

    // blink
    this.nextBlink -= 1 / 60;
    let sy = 1;
    if (this.nextBlink < 0) {
      sy = 0.12;
      if (this.nextBlink < -0.12) this.nextBlink = 2.5 + Math.random() * 3;
    }
    q.eyeL.setAttribute("transform", `translate(-25 -46) scale(1 ${sy})`);
    q.eyeR.setAttribute("transform", `translate(25 -46) scale(1 ${sy})`);
  }
}
