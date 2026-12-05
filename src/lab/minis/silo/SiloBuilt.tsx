import { AnimatePresence, motion } from "motion/react";
import { useCycle, useTimeline } from "../hooks";
import type { MiniProps } from "../types";
import { G, SiloMark, Spokes } from "./glyphs";
import { type Kind, logLine, Pane, TabIcon, TABS } from "./panes";
import "./built.css";

/*
 * Silo, built in code at the real app's proportions: the window stands for 1280 × 800 CSS px
 * and every size is a real px value (see built.css). Text is the app's 12–14 px, so at 300 px
 * wide it is texture, as it would be in a photo of the app.
 *
 *   0  one tab: a shell running the Pulse site's dev server
 *   1  split: the site opens in a browser pane; its tab joins the strip and is focused
 *   2  split again: an otto agent pane, asked to make "open" green, works        (rest)
 *   3  the window closes; the Silo server is left with the same three running
 *   4  the window opens again where it was, further along: the agent is done, "open" is green
 *   →  the browser and agent close, the shell has the window to itself again
 */
const BEATS = [2000, 1900, 2800, 2700, 2600] as const;
const REST = 4; // reopened and done: what follows is the build-up from one tab, not the window closing

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Real px to the frame's em. The 1280 px window is 50em wide, but the scene is laid out K times
 * larger and scaled down by 1/K (built.css, .sb-stage), so that 13 px text never meets the
 * browser's minimum font size at 300 px. Inside the stage, 1 real px is K × 50em / 1280.
 */
const K = 4;
const em = (px: number) => `${(px * 50 * K) / 1280}em`;
const WIN = 1280;

export function SiloBuilt({ playing }: MiniProps) {
  const step = useTimeline(BEATS, playing, REST);
  const tick = useCycle(100000, 1100, playing, 9);

  const kinds: Kind[] = step === 0 ? ["term"] : step === 1 ? ["term", "web"] : ["term", "web", "agent"];
  const n = kinds.length;
  const focus = kinds[n - 1] as Kind;
  const closed = step === 3;
  const later = step === 4;
  const w = WIN / n;

  return (
    <div className="silo-built">
      <div className="sb-stage">
      <motion.div
        className={focus === "web" ? "sb-win is-page" : "sb-win"}
        initial={false}
        animate={closed ? { opacity: 0, scale: 0.94, y: em(24) } : { opacity: 1, scale: 1, y: em(0) }}
        transition={{ duration: closed ? 0.45 : 0.55, ease: EASE, delay: closed ? 0 : 0.25 }}
      >
        <div className="sb-strip">
          <span className="sb-lights">
            <i />
            <i />
            <i />
          </span>
          <span className="sb-host">
            <G g="laptop" className="sb-i14" />
            <b>pulse</b>
            <span>This Mac</span>
          </span>
          <AnimatePresence initial={false}>
            {kinds.map((k) => (
              <motion.span
                key={k}
                className={k === focus ? "sb-tab is-active" : "sb-tab"}
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0, transition: { duration: 0.35, ease: EASE } }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <span className="sb-tab-in">
                  <TabIcon kind={k} className="sb-i13" />
                  <span className="sb-tab-title">{TABS[k].title}</span>
                  {k === "agent" && !later && <Spokes className="sb-i12 sb-tab-spin" />}
                </span>
              </motion.span>
            ))}
          </AnimatePresence>
          <span className="sb-strip-end">
            <span className="sb-layers">
              <G g="layers" className="sb-i15" />
              {n}
            </span>
            <G g="gear" className="sb-i16" />
            <G g="plus" className="sb-i16" />
          </span>
        </div>

        <div className="sb-panes">
          <AnimatePresence initial={false}>
            {kinds.map((k, i) => (
              <motion.div
                key={k}
                className={`sb-pane sb-pane-${k}`}
                initial={{ opacity: 0, left: em(WIN), width: em(0) }}
                animate={{ opacity: 1, left: em(i * w), width: em(w) }}
                exit={{ opacity: 0, left: em(WIN), width: em(0), transition: { duration: 0.45, ease: EASE } }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                <div className="sb-pane-in" style={{ width: em(w) }}>
                  <Pane kind={k} tick={tick} later={later} focused={k === focus} n={n} />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </motion.div>

      <AnimatePresence>
        {closed && (
          <motion.div
            className="sb-server-wrap"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.5, ease: EASE, delay: 0.35 } }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
          >
            <motion.div
              className="sb-server"
              initial={{ scale: 0.96, y: em(12) }}
              animate={{ scale: 1, y: em(0), transition: { duration: 0.55, ease: EASE, delay: 0.35 } }}
            >
              <Server tick={tick} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}

/** What is left when the window closes, drawn like Silo's own Sub-agents panel. */
function Server({ tick }: { tick: number }) {
  const l = logLine(tick);
  return (
    <>
      <div className="sb-server-head">
        <SiloMark className="sb-server-mark" />
        <span className="sb-server-title">Silo server</span>
        <span className="sb-server-host">
          <G g="laptop" className="sb-i13" />
          This Mac
        </span>
        <span className="sb-server-count">
          3 running <G g="chevronDown" className="sb-i11" />
        </span>
      </div>
      {(["term", "web", "agent"] as Kind[]).map((k) => (
        <div key={k} className="sb-server-row">
          <TabIcon kind={k} className="sb-i13" />
          <span className="sb-server-kind">{TABS[k].kind}</span>
          <span className="sb-server-name">{k === "term" ? "bun run dev" : TABS[k].title}</span>
          <span className="sb-server-state">
            {k === "term" && (
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={tick}
                  initial={{ opacity: 0, y: em(8) }}
                  animate={{ opacity: 1, y: em(0) }}
                  exit={{ opacity: 0, y: em(-8) }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  <i className="sb-green">[200]</i> {l.path}
                </motion.span>
              </AnimatePresence>
            )}
            {k === "web" && "localhost:4321"}
            {k === "agent" && (
              <>
                <Spokes className="sb-i12" /> Running
              </>
            )}
          </span>
        </div>
      ))}
    </>
  );
}
