// From bunk.host's source: bunk-site/src/live/rack.ts (commit 1750577).
// Changed for the miniature: no readout, live region or click / Enter stepping (the
// miniature shows only the drawing and is not interactive); fades and the first wait run on
// the loop's pausable clock; mountRack returns { setPaused, destroy }.
// Fig 1 live: an idle tour of the bunk. Renting opens a drawer, a guest drops in,
// boots (blinking) and lights up; the dial adds its 8 GB. With both berths taken a
// third request is turned away (two macOS VMs per Mac). Ending a machine opens its
// drawer, the guest lifts away (its overlay is deleted) and the dial gives the memory back.
import { translateAlong } from "../kit/iso-kit.ts";
import { DECKS, DROP, GUEST_GB, needleOf, OUT, P, RAM_GB, RESERVE_GB, trayTop } from "../figures/rack.model.ts";
import { calm, watch } from "./motion.ts";

type Berth = { id: string | null; open: number; target: number };

export function mountRack(stage: HTMLElement) {
  const svg = stage.querySelector("svg")!;
  const needle = svg.querySelector<SVGPathElement>('[data-part="needle"]')!;
  const drawers = [0, 1].map((i) => svg.querySelector<SVGGElement>(`[data-part="drawer-${i}"]`)!);
  const guests = [0, 1].map((i) => svg.querySelector<SVGGElement>(`[data-guest="berth-${i}"]`)!);
  const skies = [0, 1, 2].map((i) => svg.querySelector<SVGGElement>(`[data-part="sky-${i}"]`)!);
  const skyGuests = skies.map((g) => g.querySelector<SVGGElement>("[data-guest]")!);

  const berths: Berth[] = [
    { id: "b_7f3k2abc", open: 0, target: 0 },
    { id: null, open: 0, target: 0 },
  ];
  const gb = { at: RESERVE_GB + GUEST_GB, target: RESERVE_GB + GUEST_GB };
  // A guest in the air: which sky slot, where (x, z above the tray top), how visible.
  const air = skies.map(() => ({ x: OUT, z: 0, zt: 0, alpha: 0, at: 0, shown: false }));
  const names = ["b_m4q2xk7d", "b_9hz3pn5t", "b_r2c6wy4e", "b_t5n7ja3q", "b_x3k9fe2m"];
  let nameAt = 0;
  const nextName = () => names[nameAt++ % names.length];

  const light = (g: SVGGElement, on: boolean, booting = false) => {
    g.toggleAttribute("data-on", on);
    g.toggleAttribute("data-booting", booting);
    g.querySelectorAll(".g-body,.g-led").forEach((s) => s.toggleAttribute("data-lit", on));
  };
  // The site writes each step to the plate's corner readout; the miniature has none.
  const say = (_text: string) => {};
  const used = () => `${Math.round(gb.target)} of ${RAM_GB} GB`;
  const free = () => berths.filter((b) => !b.id).length;

  // Writes only what changed: an unchanged attribute written every frame still costs a layout.
  const written = new WeakMap<Element, Record<string, string>>();
  const put = (el: Element, key: string, value: string, apply: () => void) => {
    const seen = written.get(el) ?? {};
    if (seen[key] === value) return;
    seen[key] = value;
    written.set(el, seen);
    apply();
  };
  function draw() {
    berths.forEach((b, i) => {
      const t = translateAlong(P, [b.open, 0, 0]);
      put(drawers[i], "t", t, () => drawers[i].setAttribute("transform", t));
    });
    air.forEach((a, i) => {
      const t = translateAlong(P, [a.x, 0, a.at + a.z]);
      put(skies[i], "t", t, () => skies[i].setAttribute("transform", t));
      const o = a.alpha >= 0.999 ? "" : a.alpha.toFixed(3);
      put(skies[i], "o", o, () => (skies[i].style.opacity = o));
      const gone = a.shown ? "0" : "1";
      put(skyGuests[i], "g", gone, () => skyGuests[i].toggleAttribute("data-gone", !a.shown));
    });
    const d = needleOf(gb.at);
    put(needle, "d", d, () => needle.setAttribute("d", d));
  }

  // One loop eases every part toward its target; the director awaits `settled`.
  const loop = watch(stage, (dt, still) => {
    const ease = (v: number, t: number, tau: number) => (still ? t : Math.abs(t - v) < 0.3 ? t : v + (t - v) * (1 - Math.exp(-dt / tau)));
    let moving = false;
    for (const b of berths) {
      b.open = ease(b.open, b.target, 0.16);
      moving ||= b.open !== b.target;
    }
    for (const a of air) {
      a.z = ease(a.z, a.zt, 0.15);
      moving ||= a.z !== a.zt;
    }
    gb.at = still ? gb.target : Math.abs(gb.target - gb.at) < 0.01 ? gb.target : gb.at + (gb.target - gb.at) * (1 - Math.exp(-dt / 0.4));
    moving ||= gb.at !== gb.target;
    draw();
    return moving || director.busy;
  });

  const settled = () => loop.until(() => berths.every((b) => b.open === b.target) && air.every((a) => a.z === a.zt));
  const pause = (ms: number) => loop.sleep(ms);
  const fade = async (a: (typeof air)[number], to: number, ms: number) => {
    const from = a.alpha;
    const start = loop.now();
    await loop.until(() => {
      const t = calm() ? 1 : Math.min(1, (loop.now() - start) / ms);
      a.alpha = from + (to - from) * t;
      return t >= 1;
    });
  };

  async function rent(i: number) {
    const id = nextName();
    say(`bunk new → ${id} · placing on this Mac`);
    berths[i].target = OUT;
    await settled();
    const a = air[i];
    Object.assign(a, { x: OUT, at: trayTop(i), z: DROP, zt: DROP, alpha: 0, shown: true });
    light(skyGuests[i], false);
    await fade(a, 1, 220);
    a.zt = 0;
    await settled();
    a.shown = false;
    guests[i].toggleAttribute("data-gone", false);
    light(guests[i], false, true);
    berths[i].id = id;
    berths[i].target = 0;
    gb.target += GUEST_GB;
    say(`${id} · booting macOS 27 · ${used()}`);
    await settled();
    await pause(900);
    light(guests[i], true);
    say(`${id} running · ${free()} berth${free() === 1 ? "" : "s"} free · ${used()}`);
  }

  async function refuse() {
    const a = air[2];
    const id = nextName();
    Object.assign(a, { x: OUT + 64, at: DECKS[1] + 40, z: 60, zt: 30, alpha: 0, shown: true });
    light(skyGuests[2], false);
    say(`bunk new → ${id} · both berths taken`);
    fade(a, 1, 260);
    await settled();
    await pause(700);
    say(`two macOS VMs per Mac · ${id} goes to another Mac`);
    a.zt = 120;
    await fade(a, 0, 650);
    a.shown = false;
    await settled();
  }

  async function end(i: number) {
    const id = berths[i].id!;
    light(guests[i], false);
    say(`bunk rm ${id} · stopping`);
    gb.target -= GUEST_GB;
    berths[i].target = OUT;
    await settled();
    const a = air[i];
    guests[i].toggleAttribute("data-gone", true);
    Object.assign(a, { x: OUT, at: trayTop(i), z: 0, zt: 0, alpha: 1, shown: true });
    a.zt = DROP;
    say(`${id} erased · its disk overlay is deleted`);
    await fade(a, 0, 600);
    a.shown = false;
    await settled();
    berths[i].id = null;
    berths[i].target = 0;
    await settled();
    say(`${free()} berth${free() === 1 ? "" : "s"} free · ${used()}`);
  }

  // The tour, from the prerendered state (lower berth running).
  const steps: Array<() => Promise<void>> = [
    () => rent(1),
    () => refuse(),
    () => end(0),
    () => rent(0),
    () => end(1),
    () => end(0),
    () => rent(0),
  ];
  const director = { busy: false, step: 0, auto: !calm() };
  async function next() {
    if (director.busy) return;
    director.busy = true;
    loop.kick();
    try {
      await steps[director.step % steps.length]();
      director.step++;
    } finally {
      director.busy = false;
    }
  }
  async function tour() {
    while (director.auto) {
      if (!loop.visible) {
        await loop.until(() => loop.visible);
        continue;
      }
      await next();
      await pause(1700);
    }
  }
  draw();
  if (director.auto) loop.sleep(1400).then(tour);
  return {
    setPaused: (paused: boolean) => loop.setPaused(paused),
    destroy() {
      director.auto = false;
      loop.destroy();
    },
  };
}
