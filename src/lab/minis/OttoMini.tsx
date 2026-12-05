import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { useTimeline } from "./hooks";
import {
  AnthropicLogo,
  CheckIcon,
  FileEditIcon,
  GitBranchIcon,
  type IconProps,
  SearchIcon,
  SendIcon,
  TerminalIcon,
} from "./otto-parts";
import type { MiniProps } from "./types";
import "./otto.css";

/*
 * otto: the coding-session card from the hero of ottocode.io, ported from
 * otto/apps/landing/src/react-pages/home/AgentMockup.tsx (dark theme, NeoPop tokens from
 * src/index.css). Same copy, order, icons and colours; Tailwind classes re-expressed as plain
 * CSS in otto.css, px converted to em (1 px of the original card = 1/13 em of the card).
 *
 * The original replays one step every 650 ms and stops; here it loops:
 *   0  empty session
 *   1  the user's message
 *   2  the "build" badge
 *   3  search            4  apply_patch            5  terminal
 *   6  git_status and the lime tick with the closing line           (rest: the finished card)
 *   7  the transcript clears
 */
const STEP = 650;
const BEATS = [STEP, STEP, STEP, STEP, STEP, STEP, 3600, 500] as const;
const REST = 6;
const DONE = 6;

type Tool = {
  tool: string;
  detail: string;
  Icon: (p: IconProps) => React.ReactElement;
  tone: string;
};

const STEPS: Tool[] = [
  { tool: "search", detail: "checkout flow · 6 matches", Icon: SearchIcon, tone: "is-blue" },
  { tool: "apply_patch", detail: "cart/total.ts · +18 −4", Icon: FileEditIcon, tone: "is-coral" },
  { tool: "terminal", detail: "bun test · 24 passed", Icon: TerminalIcon, tone: "is-muted" },
  { tool: "git_status", detail: "2 files changed · ready to review", Icon: GitBranchIcon, tone: "is-blue" },
];

/* `animate-fade-in` from the landing's tailwind.config.js: opacity 0 → 1, 0.6 s ease-out. */
const FADE = { duration: 0.6, ease: "easeOut" } as const;

export function OttoMini({ playing }: MiniProps) {
  const step = useTimeline(BEATS, playing, REST);
  const clearing = step === BEATS.length - 1;
  const shown = clearing ? DONE : step;

  // Whatever is on screen at first render (the prerendered rest frame) is simply there;
  // only what appears later fades in.
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
  }, []);
  const enter = mounted.current ? { opacity: 0 } : false;

  return (
    <div className="otto-card">
      <div className="otto-head">
        <div className="otto-head-l">
          <span className="otto-dot is-coral" />
          <span className="otto-dot is-yellow" />
          <span className="otto-dot is-lime" />
          <span className="otto-session">fix-checkout-tax</span>
        </div>
        <div className="otto-head-r">
          <span>$0.0041</span>
          <span className="otto-sep">·</span>
          <AnthropicLogo className="otto-provider" />
          <span className="otto-model">claude-sonnet-4</span>
        </div>
      </div>

      <motion.div
        className="otto-body"
        initial={false}
        animate={{ opacity: clearing ? 0 : 1 }}
        transition={{ duration: clearing ? 0.4 : 0, ease: "easeOut" }}
      >
        {shown >= 1 && (
          <motion.div className="otto-ask-row" initial={enter} animate={{ opacity: 1 }} transition={FADE}>
            <p className="otto-ask">discount is applied after tax on checkout — fix it and add a regression test</p>
          </motion.div>
        )}

        {shown >= 2 && (
          <motion.div className="otto-badge-row" initial={enter} animate={{ opacity: 1 }} transition={FADE}>
            <span className="otto-badge">build</span>
          </motion.div>
        )}

        <ol className="otto-tools">
          {STEPS.map((s, i) => {
            if (shown < i + 3) return null;
            return (
              <motion.li key={s.tool} className="otto-tool" initial={enter} animate={{ opacity: 1 }} transition={FADE}>
                <s.Icon className={`otto-tool-icon ${s.tone}`} />
                <span className="otto-tool-name">{s.tool}</span>
                <span className="otto-tool-detail">{s.detail}</span>
              </motion.li>
            );
          })}
        </ol>

        {shown >= DONE && (
          <motion.div className="otto-done" initial={enter} animate={{ opacity: 1 }} transition={FADE}>
            <span className="otto-tick">
              <CheckIcon />
            </span>
            <p>
              Moved the discount above the tax line in <code>cart/total.ts</code> and added a regression test. 24
              tests pass.
            </p>
          </motion.div>
        )}
      </motion.div>

      <div className="otto-foot">
        <span className="otto-placeholder">Ask otto anything…</span>
        <span className="otto-send">
          <SendIcon />
        </span>
      </div>
    </div>
  );
}
