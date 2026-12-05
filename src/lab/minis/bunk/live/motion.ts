// From bunk.host's source: bunk-site/src/live/motion.ts (commit 1750577).
// Changed for the miniature: the loop can be paused (`setPaused`: no frames, sleeps hold
// their remaining time, `now()` stops) and torn down (`destroy`), as `<Mini playing>` asks.
// One frame loop per figure (Anatomy's motion rules): time-based, clamped dt,
// stops when settled or offscreen, jumps to targets under reduced motion.
const reduce = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
export const calm = () => !!reduce?.matches;

export interface Loop {
  /** Start the loop if it is idle (after changing a target). */
  kick(): void;
  /** Resolves on the first frame where `done()` is true (checked every frame). */
  until(done: () => boolean): Promise<void>;
  sleep(ms: number): Promise<void>;
  /** Milliseconds of running time: stands still while paused. */
  now(): number;
  readonly visible: boolean;
  setPaused(paused: boolean): void;
  destroy(): void;
}

export function watch(stage: Element, tick: (dt: number, still: boolean) => boolean): Loop {
  let frame = 0;
  let last = 0;
  let visible = false;
  let paused = false;
  let dead = false;
  // The clock: wall time minus the time spent paused.
  let pausedAt = 0;
  let pausedFor = 0;
  const now = () => (paused ? pausedAt : performance.now()) - pausedFor;
  const waiters: Array<{ done: () => boolean; resolve: () => void }> = [];
  // Sleeps keep their end on the paused clock; a pause clears their timers, a resume re-arms them.
  const sleepers = new Set<{ end: number; resolve: () => void; timer: number }>();
  const arm = (s: { end: number; resolve: () => void; timer: number }) => {
    s.timer = window.setTimeout(() => {
      sleepers.delete(s);
      s.resolve();
    }, Math.max(0, s.end - now()));
  };
  const running = () => visible && !paused && !dead;
  const step = (time: number) => {
    const dt = last ? Math.min((time - last) / 1000, 1 / 30) : 1 / 60;
    last = time;
    const going = tick(dt, calm());
    for (let i = waiters.length - 1; i >= 0; i--) {
      if (waiters[i].done()) {
        waiters[i].resolve();
        waiters.splice(i, 1);
      }
    }
    frame = running() && (going || waiters.length > 0) ? requestAnimationFrame(step) : 0;
  };
  const kick = () => {
    if (!frame && running()) {
      last = 0;
      frame = requestAnimationFrame(step);
    }
  };
  const observer = new IntersectionObserver(
    (entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible) kick();
    },
    { rootMargin: "120px 0px" },
  );
  observer.observe(stage);
  return {
    kick,
    until(done) {
      return new Promise((resolve) => {
        waiters.push({ done, resolve });
        kick();
      });
    },
    sleep: (ms) =>
      new Promise((resolve) => {
        const s = { end: now() + (calm() ? Math.min(ms, 200) : ms), resolve, timer: 0 };
        sleepers.add(s);
        if (!paused && !dead) arm(s);
      }),
    now,
    get visible() {
      return visible && !paused && !dead;
    },
    setPaused(next) {
      if (dead || next === paused) return;
      if (next) {
        pausedAt = performance.now();
        paused = true;
        cancelAnimationFrame(frame);
        frame = 0;
        for (const s of sleepers) clearTimeout(s.timer);
      } else {
        pausedFor += performance.now() - pausedAt;
        paused = false;
        for (const s of sleepers) arm(s);
        kick();
      }
    },
    destroy() {
      dead = true;
      cancelAnimationFrame(frame);
      frame = 0;
      for (const s of sleepers) clearTimeout(s.timer);
      sleepers.clear();
      waiters.length = 0;
      observer.disconnect();
    },
  };
}
