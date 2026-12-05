/**
 * Travelling chibi.
 *
 * Draws a dashed zigzag trail through every `.slot` on the page and moves one
 * rigged chibi (see chibi.ts) along it as you scroll:
 *  - between stops it skates or runs,
 *  - beside lists it hops onto a rope, climbs down hand over hand and hops off,
 *  - at each stop it eases into that slot's pose and the section's object bounces.
 * Because the rig blends between poses, nothing ever snaps.
 *
 * Phones and reduced-motion users get a chibi sitting in each slot instead
 * (animated on phones, still with reduced motion).
 */
import { Chibi, ANCHOR_Y, ROPE_UNITS, type PoseName } from "./chibi";

type Pt = { x: number; y: number };
type Mode = "skate" | "run" | "rope" | "hop";

/** Movement cycle for diagonal stretches between stops. */
const TRAVEL_MODES: Mode[] = ["skate", "run"];
const DWELL = 90; // px of scroll the chibi rests at each stop
const CHAR = 1.2; // character height relative to the slot height
const SVG_NS = "http://www.w3.org/2000/svg";

export function initTrail() {
  const root = document.getElementById("trail");
  if (!root) return;

  const stops = [...root.querySelectorAll<HTMLElement>(".stop")];
  const slots = [...root.querySelectorAll<HTMLElement>(".slot")];
  const svg = root.querySelector<SVGSVGElement>(".trail-svg")!;
  const base = svg.querySelector<SVGPathElement>(".trail-base")!;
  const done = svg.querySelector<SVGPathElement>(".trail-done")!;
  const ropes = svg.querySelector<SVGGElement>(".ropes")!;
  const clip = svg.querySelector<SVGRectElement>("#trail-clip rect")!;
  const traveller = root.querySelector<HTMLElement>(".traveller")!;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mq = window.matchMedia("(min-width: 761px) and (prefers-reduced-motion: no-preference)");

  // Pop things in as their section scrolls into view.
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    { rootMargin: "0px 0px -15% 0px" },
  );
  stops.forEach((s) => io.observe(s));

  // ─── Rigs ───
  const hero = new Chibi(traveller, "wave");
  const slotRigs: Chibi[] = slots.map((s) => {
    const c = new Chibi(s, (s.dataset.pose as PoseName) || "stand");
    c.flip = s.dataset.flip === "1";
    return c;
  });

  /** Size + place a rig's svg so the character stands on the bottom of `box`. */
  function fitInBox(c: Chibi, h: number, w: number) {
    const b = Chibi.box(h * CHAR);
    Object.assign(c.el.style, {
      position: "absolute",
      width: `${b.w}px`,
      height: `${b.h}px`,
      left: `${w / 2 - b.ax}px`,
      top: `${h - (b.ay - ANCHOR_Y * b.s)}px`, // feet on the slot's bottom edge
    });
  }

  // ─── Route state ───
  let routeLen: number[] = [];
  let segMode: Mode[] = [];
  let lengths: number[] = []; // path length at each slot
  let scrollAt: number[] = []; // scroll position where the chibi rests at each slot
  let ropeLines: { x: number; top: number; bottom: number }[] = [];
  let size = { w: 0, h: 0 };
  let scale = 1;
  let lift = 0;
  let curL = 0;
  let travelDir = 1;
  let enabled = false;
  let activeIdx = -1;

  const segPath = (a: Pt, b: Pt) => {
    const dy = (b.y - a.y) * 0.55;
    return ` C ${a.x} ${a.y + dy}, ${b.x} ${b.y - dy}, ${b.x} ${b.y}`;
  };
  const buildPath = (pts: Pt[]) =>
    pts.slice(1).reduce((d, b, i) => d + segPath(pts[i], b), `M ${pts[0].x} ${pts[0].y}`);

  function layout() {
    enabled = mq.matches && slots.length > 1;
    root!.classList.toggle("travel", enabled);

    const first = slots[0].getBoundingClientRect();
    size = { w: first.width, h: first.height };
    scale = Chibi.box(size.h * CHAR).s;
    slotRigs.forEach((c, i) => {
      fitInBox(c, size.h, size.w);
      // single-column layout puts the object left of the chibi: face it
      const s = slots[i];
      c.flip = !enabled && s.previousElementSibling ? true : s.dataset.flip === "1";
    });
    if (!enabled) return;

    const r = root!.getBoundingClientRect();
    const top = r.top + window.scrollY;
    const centres = slots.map((s) => {
      const b = s.getBoundingClientRect();
      return { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2 };
    });

    // The character is drawn `lift` px above the trail so its feet land on the
    // slot's bottom edge at stops. Relative to the trail point:
    lift = -ANCHOR_Y * scale - size.h / 2;
    const feet = size.h / 2; // feet
    // climbing grip: highest hand (char y ≈ -125) stays just under the peg
    const hands = lift + 8 * scale;

    const route: Pt[] = [];
    const slotRouteIdx: number[] = [];
    segMode = [];
    ropeLines = [];
    let travelN = 0;
    slots.forEach((s, i) => {
      slotRouteIdx.push(route.length);
      route.push(centres[i]);
      if (i === slots.length - 1) return;
      const list = s.closest(".stop")?.querySelector(".jobs, .posts");
      if (list) {
        // Rope from a peg under the stop down past the list. Hop on with the
        // hands just under the peg, climb until the feet reach the knot, hop off.
        const x = centres[i].x;
        const ropeTop = centres[i].y + size.h / 2 + 8;
        const bottom = list.getBoundingClientRect().bottom - r.top - 10;
        ropeLines.push({ x, top: ropeTop, bottom });
        const onY = ropeTop + hands;
        const offY = Math.max(onY + 1, bottom - feet);
        route.push({ x, y: onY });
        segMode.push("hop");
        route.push({ x, y: offY });
        segMode.push("rope");
        route.push({ x, y: bottom + feet * 0.2 });
        segMode.push("hop");
      }
      segMode.push(TRAVEL_MODES[travelN++ % TRAVEL_MODES.length]);
    });

    svg.setAttribute("width", String(r.width));
    svg.setAttribute("height", String(r.height));
    svg.setAttribute("viewBox", `0 0 ${r.width} ${r.height}`);
    clip.setAttribute("width", String(r.width));
    const d = buildPath(route);
    base.setAttribute("d", d);
    done.setAttribute("d", d);
    drawRopes();

    const probe = document.createElementNS(SVG_NS, "path");
    svg.appendChild(probe);
    routeLen = route.map((_, ri) => {
      if (ri === 0) return 0;
      probe.setAttribute("d", buildPath(route.slice(0, ri + 1)));
      return probe.getTotalLength();
    });
    probe.remove();
    lengths = slotRouteIdx.map((ri) => routeLen[ri]);

    const vh = window.innerHeight;
    const maxScroll = document.documentElement.scrollHeight - vh;
    scrollAt = centres.map((p) => Math.max(0, Math.min(maxScroll, top + p.y - vh * 0.5)));
    scrollAt[0] = 0;
    scrollAt[scrollAt.length - 1] = maxScroll;
    for (let i = scrollAt.length - 2; i >= 1; i--) scrollAt[i] = Math.min(scrollAt[i], scrollAt[i + 1] - DWELL * 2);
    for (let i = 1; i < scrollAt.length; i++) scrollAt[i] = Math.max(scrollAt[i], scrollAt[i - 1] + DWELL * 2);

    const b = Chibi.box(size.h * CHAR);
    Object.assign(hero.el.style, { width: `${b.w}px`, height: `${b.h}px` });
    curL = targetLength();
  }

  /** Page ropes: same thickness, colour and twist as the rope the rig holds. */
  function drawRopes() {
    ropes.innerHTML = "";
    const rw = ROPE_UNITS * scale;
    const el = (tag: string, attrs: Record<string, string | number>) => {
      const n = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
      return n;
    };
    ropeLines.forEach(({ x, top, bottom }, i) => {
      const pid = `rope-twist-${i}`;
      const pat = el("pattern", { id: pid, patternUnits: "userSpaceOnUse", width: rw, height: rw * 0.9, x: x - rw / 2, y: top });
      pat.append(
        el("rect", { width: rw, height: rw * 0.9, fill: "#e0231f" }),
        el("path", { d: `M 0 ${rw * 0.9} L ${rw} 0`, stroke: "#a8160f", "stroke-width": rw * 0.28, "stroke-linecap": "square", fill: "none" }),
      );
      ropes.append(
        pat,
        el("rect", { x: x - rw / 2, y: top, width: rw, height: bottom - top, rx: rw / 2, fill: `url(#${pid})` }),
        el("rect", { x: x - rw * 1.8, y: top - rw * 0.8, width: rw * 3.6, height: rw * 1.2, rx: rw * 0.6, class: "rope-peg" }),
        el("circle", { cx: x, cy: bottom, r: rw * 0.9, fill: "#c41c17" }),
      );
    });
  }

  function targetLength() {
    const s = window.scrollY;
    const n = scrollAt.length;
    if (s <= scrollAt[0] + DWELL) return lengths[0];
    for (let i = 0; i < n - 1; i++) {
      const leave = scrollAt[i] + DWELL;
      const arrive = scrollAt[i + 1] - DWELL;
      if (s < leave) return lengths[i];
      if (s < arrive) {
        const t = (s - leave) / (arrive - leave);
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        return lengths[i] + ease * (lengths[i + 1] - lengths[i]);
      }
    }
    return lengths[n - 1];
  }

  const segAt = (len: number) => {
    for (let i = 0; i < segMode.length; i++) if (len < routeLen[i + 1]) return i;
    return segMode.length - 1;
  };

  function step(dt: number) {
    const target = targetLength();
    const prev = curL;
    curL += (target - curL) * (1 - Math.exp(-dt * 9));
    if (Math.abs(target - curL) < 0.3) curL = target;
    const moved = curL - prev;
    if (Math.abs(moved) > 0.05) travelDir = moved > 0 ? 1 : -1;

    const p = base.getPointAtLength(curL);
    clip.setAttribute("height", String(p.y));

    let idx = -1;
    for (let i = 0; i < lengths.length; i++) if (Math.abs(curL - lengths[i]) < 3) idx = i;

    hero.extraLean = 0;
    hero.ropeTop = -268;
    if (idx >= 0) {
      hero.pose = (slots[idx].dataset.pose as PoseName) || "stand";
      hero.flip = slots[idx].dataset.flip === "1";
    } else {
      const si = segAt(curL);
      const mode = segMode[si];
      hero.pose = mode;
      const total = lengths[lengths.length - 1];
      const ahead = base.getPointAtLength(Math.min(total, curL + 3));
      const behind = base.getPointAtLength(Math.max(0, curL - 3));
      const vx = (ahead.x - behind.x) * travelDir;
      const vy = (ahead.y - behind.y) * travelDir;

      if (mode === "rope" || mode === "hop") {
        hero.flip = false;
        hero.phase += Math.abs(moved) / (11 * scale); // hand over hand with distance
        // clip the rope in his hands at the peg
        const rope = ropeLines.find((r) => Math.abs(r.x - p.x) < 2 && p.y > r.top - size.h && p.y < r.bottom + size.h);
        if (rope) hero.ropeTop = (rope.top - (p.y - lift)) / scale + ANCHOR_Y;
      } else {
        if (Math.abs(vx) > 0.05) hero.flip = vx < 0;
        hero.phase += Math.abs(moved) / (9 * scale); // stride with distance
        if (mode === "skate") {
          const ang = (Math.atan2(vy, Math.abs(vx)) * 180) / Math.PI;
          hero.extraLean = Math.max(-18, Math.min(18, (hero.flip ? -1 : 1) * ang * 0.3));
        }
      }
    }

    hero.update(dt);
    const b = Chibi.box(size.h * CHAR);
    traveller.style.transform = `translate(${p.x - b.ax}px, ${p.y - b.ay - lift}px)`;

    if (idx !== activeIdx) {
      activeIdx = idx;
      stops.forEach((s) => s.classList.remove("active"));
      if (idx >= 0) {
        const stop = slots[idx].closest(".stop") as HTMLElement | null;
        stop?.classList.add("in");
        void stop?.offsetWidth; // restart the bounce
        stop?.classList.add("active");
      }
    }
  }

  let last = performance.now();
  function loop(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (enabled) step(dt);
    else if (!reduced.matches) slotRigs.forEach((c) => c.update(dt));
    requestAnimationFrame(loop);
  }

  let timer: number | undefined;
  window.addEventListener("resize", () => {
    clearTimeout(timer);
    timer = window.setTimeout(layout, 120);
  });
  mq.addEventListener("change", layout);
  document.fonts?.ready.then(layout);
  window.addEventListener("load", layout);
  layout();
  requestAnimationFrame(loop);
}
