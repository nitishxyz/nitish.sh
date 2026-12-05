import {
  AnimatePresence,
  motion,
  type MotionValue,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Mini } from "../minis/Mini";
import { type Flagship, flagships } from "../projects";
import { blockVars, EASE, ProjectLink } from "./shared";

/** How long each project holds the stage. */
const TURN_MS = 6000;

/**
 * The hero: "I build <word>" and the stage below it are one turn. Every TURN_MS the next
 * flagship takes both; the active tab fills left to right meanwhile. Picking a tab stops the
 * turns. They also wait while the pointer rests on the stage, while it is off screen, while a
 * detail is open, and for good under reduced motion.
 */
export function Hero({ held }: { held: boolean }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(false);
  const [resting, setResting] = useState(false);
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { amount: 0.3 });
  const progress = useMotionValue(0);

  const running = !picked && !reduced && !resting && inView && !held;
  const runningRef = useRef(running);
  runningRef.current = running;

  useAnimationFrame((_, delta) => {
    if (!runningRef.current) return;
    // A long frame (a tab coming back) should not skip a turn.
    const p = progress.get() + Math.min(delta, 250) / TURN_MS;
    if (p >= 1) {
      progress.set(0);
      setIndex((i) => (i + 1) % flagships.length);
    } else progress.set(p);
  });

  // Picked, or no turns at all: the tab stands full.
  useEffect(() => {
    if (picked || reduced) progress.set(1);
  }, [picked, reduced, progress]);

  const pick = (i: number) => {
    setIndex(i);
    setPicked(true);
    progress.set(1);
  };

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = flagships.length;
    const to =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? (index + 1) % n
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? (index - 1 + n) % n
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? n - 1
              : -1;
    if (to < 0) return;
    e.preventDefault();
    pick(to);
    tabRefs.current[to]?.focus();
  };

  const p = flagships[index] ?? (flagships[0] as Flagship);

  return (
    <section className="g-hero" aria-labelledby="g-hero-title">
      <h1 id="g-hero-title" className="g-title g-rise">
        <span className="g-title-line">Hi, I'm Nitish.</span>
        <BuildLine p={p} />
      </h1>
      <p className="g-lede g-rise g-rise--2">Senior software engineer, mobile and full-stack.</p>

      <div
        className="g-stage-wrap g-rise g-rise--3"
        onPointerEnter={(e) => e.pointerType === "mouse" && setResting(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setResting(false)}
      >
        <div
          ref={stageRef}
          className="g-stage"
          style={blockVars(p)}
          role="tabpanel"
          id="g-stage"
          aria-labelledby={`g-tab-${p.id}`}
        >
          <div className="g-stage-art">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={p.id}
                className="g-stage-mini"
                initial={{ opacity: 0, scale: 0.92, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: -10 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <Mini id={p.id} play={!held} />
              </motion.div>
            </AnimatePresence>
          </div>
          {/* Every project's words sit in one cell, so the block keeps its height between turns. */}
          <div className="g-stage-text">
            {flagships.map((f) => {
              const on = f.id === p.id;
              return (
                <div key={f.id} className="g-stage-item" data-on={on} aria-hidden={!on}>
                  <p className="g-stage-name">{f.name}</p>
                  <p className="g-stage-line">{f.line}</p>
                  <div className="g-stage-actions">
                    <ProjectLink p={f} tabIndex={on ? undefined : -1} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="g-tabs" role="tablist" aria-label="Projects" onKeyDown={onTabKey}>
          {flagships.map((f, i) => (
            <Tab
              key={f.id}
              f={f}
              active={i === index}
              progress={progress}
              onPick={() => pick(i)}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/** "I build" and the word in its pill, both gliding as the pill changes width. */
function BuildLine({ p }: { p: Flagship }) {
  return (
    <span className="g-title-line g-build">
      <span className="g-sr">I build {listOf(flagships.map((f) => f.builds))}.</span>
      <motion.span layout="position" className="g-build-lead" aria-hidden="true" transition={{ duration: 0.4, ease: EASE }}>
        I build
      </motion.span>
      <motion.span
        layout
        aria-hidden="true"
        className="g-word"
        style={{ background: p.color.accent, color: p.color.onAccent }}
        transition={{ layout: { duration: 0.4, ease: EASE } }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={p.builds}
            layout="position"
            className="g-word-text"
            initial={{ y: "70%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={{ y: "-70%", opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            {p.builds}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </span>
  );
}

function listOf(words: string[]): string {
  if (words.length < 2) return words.join("");
  return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}

function Tab({
  f,
  active,
  progress,
  onPick,
  ref,
}: {
  f: Flagship;
  active: boolean;
  progress: MotionValue<number>;
  onPick: () => void;
  ref: (el: HTMLButtonElement | null) => void;
}) {
  return (
    <button
      ref={ref}
      type="button"
      role="tab"
      id={`g-tab-${f.id}`}
      aria-selected={active}
      aria-controls="g-stage"
      tabIndex={active ? 0 : -1}
      className="g-tab"
      data-on={active}
      onClick={onPick}
      style={blockVars(f)}
    >
      <TabLabel f={f} />
      {active && <TabFill f={f} progress={progress} />}
    </button>
  );
}

function TabLabel({ f }: { f: Flagship }) {
  return (
    <span className="g-tab-label">
      <i className="g-tab-dot" />
      {f.name}
    </span>
  );
}

/**
 * The turn's clock: the project's block colour growing over the tab, with the label redrawn
 * in the block's text colour inside it (so it reads on a night block as well as a pastel one).
 */
function TabFill({ f, progress }: { f: Flagship; progress: MotionValue<number> }) {
  const clipPath = useTransform(progress, (v) => `inset(0 ${((1 - v) * 100).toFixed(2)}% 0 0 round 999px)`);
  return (
    <motion.span className="g-tab-fill" style={{ clipPath }} aria-hidden="true">
      <TabLabel f={f} />
    </motion.span>
  );
}
