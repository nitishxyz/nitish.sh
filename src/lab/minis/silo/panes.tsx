import { AnimatePresence, motion } from "motion/react";
import { G, type Glyph, PulseRing, Spokes } from "./glyphs";

export type Kind = "term" | "web" | "agent";

const EASE = [0.22, 1, 0.36, 1] as const;

/** A tab's icon and title: the same in the strip, the pane header and the server card. */
export const TABS: Record<Kind, { title: string; kind: string }> = {
  term: { title: "bun", kind: "SHELL" },
  web: { title: "Pulse: an open stack for your health", kind: "WEB" },
  agent: { title: "Green headline on the Pulse hero", kind: "AGENT" },
};

export function TabIcon({ kind, className }: { kind: Kind; className?: string }) {
  if (kind === "web") return <PulseRing className={className} />;
  return <G g={kind === "term" ? "terminal" : "sparkles"} className={className} />;
}

/** The dev server's request log (the shell keeps writing it while the window is closed). */
const PATHS = ["/", "/_astro/client.js", "/stack", "/ring.svg", "/", "/api/feeds", "/fonts/inter.woff2", "/"];
const MS = [14, 3, 9, 2, 11, 6, 2, 8];
export function logLine(n: number): { time: string; path: string; ms: number } {
  const s = 20 + n * 2;
  const time = `12:${String(4 + Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  return { time, path: PATHS[n % PATHS.length] as string, ms: MS[n % MS.length] as number };
}

/** Silo's pane header: a 27 px row. Browser panes get the navigation row instead. */
function Header({ kind, focused }: { kind: Kind; focused: boolean }) {
  if (kind === "web") {
    return (
      <div className="sb-head sb-head-web">
        <PulseRing className="sb-i12" />
        <G g="chevronLeft" className="sb-i14 sb-nav" />
        <G g="chevronRight" className="sb-i14 sb-nav is-off" />
        <G g="reload" className="sb-i12 sb-nav" />
        <G g="lock" className="sb-i11 sb-lock" />
        <span className="sb-address">localhost:4321</span>
        <span className="sb-head-tools">
          <G g="gear" className="sb-i13" />
          <G g="columns" className="sb-i13" />
          <G g="rows" className="sb-i13" />
          <G g="expand" className="sb-i13" />
          <G g="close" className="sb-i13" />
        </span>
      </div>
    );
  }
  return (
    <div className={focused ? "sb-head is-focused" : "sb-head"}>
      <TabIcon kind={kind} className="sb-i13 sb-head-icon" />
      <span className="sb-head-title">{kind === "term" ? "bun" : TABS.agent.title}</span>
      {kind === "agent" && <G g="chevronDown" className="sb-i11" />}
      <G g="folder" className="sb-i12 sb-folder" />
      <span className="sb-head-folder">pulse</span>
      <span className="sb-head-tools">
        {(["compare", "history", "comment", "gear", "columns", "rows", "expand", "close"] as Glyph[]).map((g) => (
          <G key={g} g={g} className="sb-i13" />
        ))}
      </span>
    </div>
  );
}

export function Pane({ kind, tick, later, focused, n }: { kind: Kind; tick: number; later: boolean; focused: boolean; n: number }) {
  return (
    <>
      <Header kind={kind} focused={focused} />
      {kind === "term" && <Shell tick={tick} />}
      {kind === "web" && <Page green={later} narrow={n >= 3} />}
      {kind === "agent" && <Agent done={later} />}
    </>
  );
}

/* ---------- the shell (term/docs/ref/current-app.jpg) ---------- */

function Tulip() {
  return (
    <svg className="sb-tulip" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 4l3 3 3-4 3 4 3-3v6a6 6 0 0 1-12 0Z" fill="currentColor" />
      <path d="M12 15v6M8.5 18.5 12 21l3.5-2.5" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Shell({ tick }: { tick: number }) {
  const lines: number[] = [];
  for (let i = Math.max(0, tick - 13); i <= tick; i++) lines.push(i);
  return (
    <div className="sb-shell">
      <div className="sb-prompt">
        <span className="sb-seg sb-seg-user">
          <Tulip />
          bat
        </span>
        <span className="sb-seg sb-seg-dir">~/dev/pulse</span>
      </div>
      <div>
        <span className="sb-ret">↳</span> <span className="sb-cmd">bun run dev</span>
      </div>
      <div className="sb-dim">$ astro dev</div>
      <div>&nbsp;</div>
      <div>
        <span className="sb-astro"> astro </span> <span className="sb-green">v5.13.2</span> ready in 412 ms
      </div>
      <div>&nbsp;</div>
      <div>
        ┃ Local&nbsp;&nbsp;&nbsp; <span className="sb-cyan">http://localhost:4321/</span>
      </div>
      <div className="sb-dim">┃ Network&nbsp; use --host to expose</div>
      <div>&nbsp;</div>
      {lines.map((i) => {
        const l = logLine(i);
        return (
          <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
            <span className="sb-dim">{l.time}</span> <span className="sb-green">[200]</span> {l.path}{" "}
            <span className="sb-dim">{l.ms}ms</span>
          </motion.div>
        );
      })}
    </div>
  );
}

/* ---------- the page: pulse.nitish.sh, as in the split screenshot ---------- */

function Page({ green, narrow }: { green: boolean; narrow: boolean }) {
  return (
    <div className={narrow ? "sb-page is-narrow" : "sb-page"}>
      <div className="sb-page-nav">
        <PulseRing className="sb-page-logo" />
        <span className="sb-page-name">Pulse</span>
        <G g="sun" className="sb-page-sun" />
        <span className="sb-page-signin">Sign in</span>
        <G g="menu" className="sb-page-menu" />
      </div>
      <span className="sb-page-badge">
        <i />
        An open health platform
      </span>
      {/* A picture of a page: a div, so the miniature adds no heading to the real page's outline. */}
      <div className="sb-page-h1">
        Your health, <span className={green ? "is-green" : undefined}>open</span>
        <br />
        at every layer.
      </div>
      <p className="sb-page-sub">
        From the sensor to the page your
        <br />
        doctor sees. Replace or extend any of it.
      </p>
      <div className="sb-page-btns">
        <span className="sb-page-btn is-primary">
          Create your Pulse account <G g="arrowRight" className="sb-page-arrow" />
        </span>
        <span className="sb-page-btn">See the stack</span>
      </div>
      <span className="sb-page-label">FEEDS IT</span>
      <div className="sb-page-rows">
        <FeedRow g="activity" hue="green" title="Wearables" line="WHOOP strap today; Pulse Band designed" />
        <FeedRow g="fileText" hue="green" title="Lab reports" line="A PDF or a photo, read for you" />
        <FeedRow g="message" hue="amber" title="What you tell it" line="“Started vitamin D today”" />
      </div>
    </div>
  );
}

function FeedRow({ g, hue, title, line }: { g: Glyph; hue: "green" | "amber"; title: string; line: string }) {
  return (
    <div className="sb-feed">
      <span className={`sb-feed-tile is-${hue}`}>
        <G g={g} className="sb-i18" />
      </span>
      <span className="sb-feed-text">
        <b>{title}</b>
        <span>{line}</span>
      </span>
    </div>
  );
}

/* ---------- the agent: otto's transcript, Todos, composer and status line ---------- */

function Agent({ done }: { done: boolean }) {
  return (
    <div className="sb-agent">
      <div className="sb-log">
        <div className="sb-bubble">make “open” green in the hero</div>
        {done ? (
          <>
            <div className="sb-grey">
              Worked for 21s · ran 2 commands <G g="chevronRight" className="sb-i11" />
            </div>
            <motion.p
              className="sb-para"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.5 }}
            >
              “open” is green now. The dev server reloaded the page on its own.
            </motion.p>
            <motion.div
              className="sb-changed"
              initial={{ opacity: 0, y: "1.2em" }}
              animate={{ opacity: 1, y: "0em" }}
              transition={{ duration: 0.45, ease: EASE, delay: 0.8 }}
            >
              <G g="compare" className="sb-i14 sb-changed-icon" />
              <span className="sb-changed-text">
                <span>
                  1 file changed <ins>+3</ins> <del>−1</del>
                </span>
                <small>src/routes/index.tsx</small>
              </span>
              <span className="sb-review">
                Review <G g="chevronRight" className="sb-i11" />
              </span>
            </motion.div>
          </>
        ) : (
          <>
            <motion.div
              className="sb-grey"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.6 }}
            >
              Thought for 2s <G g="chevronRight" className="sb-i11" />
            </motion.div>
            <motion.p
              className="sb-para"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 1.0 }}
            >
              The headline is in <code>src/routes/index.tsx</code>. I'll wrap “open” in the brand green.
            </motion.p>
            <motion.div
              className="sb-work"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 1.5 }}
            >
              <div className="sb-working">
                Working for 6s <Spokes className="sb-i12" />
                <span className="sb-stop">
                  Stop <kbd>esc</kbd>
                </span>
              </div>
              <div className="sb-tool">
                <G g="file" className="sb-i13" />
                <span>Read src/routes/index.tsx</span>
                <em>0.1s</em>
                <G g="chevronRight" className="sb-i11" />
              </div>
              <div className="sb-tool is-live">
                <Spokes className="sb-i13" />
                <span>Editing src/routes/index.tsx</span>
              </div>
            </motion.div>
          </>
        )}
      </div>

      <div className="sb-foot">
        <div className="sb-todos">
          <G g="todo" className="sb-i13" />
          <b>Todos</b>
          <i className="sb-todos-sep" />
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={done ? "d" : "w"}
              className="sb-todo"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <G g={done ? "check" : "circle"} className={done ? "sb-i12 is-ok" : "sb-i12"} />
              {done ? "Check the page" : "Green “open”"}
            </motion.span>
          </AnimatePresence>
          <span className="sb-todos-count">{done ? "2/2" : "0/2"} done</span>
          <G g="chevronUp" className="sb-i11" />
        </div>
        <div className="sb-composer">
          <G g="dots" className="sb-i14" />
          <span className="sb-placeholder">Message the agent</span>
          <span className="sb-send">
            <G g="arrowUp" className="sb-i14" />
          </span>
        </div>
        <div className="sb-status">
          <span>
            BUILD <G g="chevronUp" className="sb-i10" />
          </span>
          <span className="sb-model">
            <b>A\</b> / claude-sonnet-4-5
          </span>
          <span className="sb-status-end">
            {done ? "61k" : "48k"}
            <span className="sb-ctx" />
            <G g="brain" className="sb-i13" />
            <G g="plus" className="sb-i13" />
          </span>
        </div>
      </div>
    </div>
  );
}
