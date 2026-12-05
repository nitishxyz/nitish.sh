import { AnimatePresence, motion } from "motion/react";
import { Face, happy, idle, surprised } from "../Face";
import { useCycle, useTimeline } from "./hooks";
import { MeetIcon } from "./meet-icons";
import type { MiniProps } from "./types";
import "./meet.css";

/*
 * Pager Meet's hero, as one story: a call on the dark stage with the speaker moving around it;
 * Zoe's iPhone rings with the call, Zoe answers and joins as a fifth tile, talks, and hangs up.
 *
 *   0 Ada talks          1 Max talks         2 Zoe's phone rings (rest)   3 Zoe answers
 *   4 Zoe joins, talks   5 Nana talks        6 Zoe hangs up               7 Zoe's tile leaves
 */
const BEATS = [1500, 1500, 2400, 600, 2400, 1600, 500, 1100] as const;
const REST = 2;

const PEOPLE = ["Nana", "Ada", "Max", "Uma"] as const;
/** Who is talking at each step. */
const SPEAKER = ["Ada", "Max", "Max", "Max", "Zoe", "Nana", "Nana", "Nana"] as const;

const EASE = [0.22, 1, 0.36, 1] as const;

type PhoneState = "lock" | "ringing" | "answer" | "call" | "end";
const PHONE: PhoneState[] = ["lock", "lock", "ringing", "answer", "call", "call", "end", "lock"];

function clock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function Tile({ name, talking }: { name: string; talking: boolean }) {
  return (
    <motion.div
      layout
      className={`meet-tile${talking ? " is-talking" : ""}`}
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.7 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      <motion.span layout="position" className="meet-tile-face" transition={{ duration: 0.5, ease: EASE }}>
        <Face name={name} expression={talking ? happy : idle} />
      </motion.span>
      <motion.span layout="position" className="meet-tile-name" transition={{ duration: 0.5, ease: EASE }}>
        {talking && <span className="meet-level" />}
        {name}
      </motion.span>
    </motion.div>
  );
}

function Stage({ step, seconds }: { step: number; seconds: number }) {
  const kaiIn = step >= 4 && step <= 6;
  const speaker = SPEAKER[step];
  const names: string[] = kaiIn ? [...PEOPLE, "Zoe"] : [...PEOPLE];
  return (
    <div className="meet-stage">
      <div className="meet-bar">
        <span className="meet-lights">
          <i />
          <i />
          <i />
        </span>
        <span className="meet-room">sunday-call</span>
        <span className="meet-copy">
          <MeetIcon name="copy" />
        </span>
        <span className="meet-time">· {clock(seconds)}</span>
      </div>
      <div className={`meet-grid${kaiIn ? " is-five" : ""}`}>
        <AnimatePresence initial={false} mode="popLayout">
          {names.map((name) => (
            <Tile key={name} name={name} talking={name === speaker} />
          ))}
        </AnimatePresence>
      </div>
      <div className="meet-controls">
        <span className="meet-ctl meet-ctl-pair">
          <MeetIcon name="mic" />
          <span className="meet-caret">
            <MeetIcon name="chevron" />
          </span>
        </span>
        <span className="meet-ctl meet-ctl-pair">
          <MeetIcon name="video" />
          <span className="meet-caret">
            <MeetIcon name="chevron" />
          </span>
        </span>
        <span className="meet-ctl">
          <MeetIcon name="share" />
        </span>
        <span className="meet-sep" />
        <span className="meet-ctl">
          <MeetIcon name="chat" />
          <span className="meet-badge">3</span>
        </span>
        <span className="meet-ctl">
          <MeetIcon name="users" />
        </span>
        <span className="meet-ctl meet-ctl-amber">
          <MeetIcon name="gear" />
        </span>
        <span className="meet-leave">
          <MeetIcon name="leave" />
          Leave
        </span>
      </div>
    </div>
  );
}

const screen = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 1.02 },
  transition: { duration: 0.4, ease: EASE },
};

/** Zoe's iPhone: locked, ringing with the call, in the call, hanging up. */
function PhoneStatus({ time }: { time: boolean }) {
  return (
    <div className="meet-status">
      <span className="meet-status-time">{time ? "9:41" : ""}</span>
      <span className="meet-status-sys">
        <svg viewBox="0 0 18 12" aria-hidden="true">
          <rect x="0" y="8" width="3" height="4" rx="1" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
          <rect x="10" y="3" width="3" height="9" rx="1" />
          <rect x="15" y="0" width="3" height="12" rx="1" />
        </svg>
        <i className="meet-status-battery" />
      </span>
    </div>
  );
}

function Phone({ state, seconds }: { state: PhoneState; seconds: number }) {
  const ringing = state === "ringing" || state === "answer";
  const inCall = state === "call" || state === "end";
  return (
    <div className="meet-phone">
      <span className="meet-island" />
      <div className="meet-screen">
        <PhoneStatus time={state !== "lock"} />
        <AnimatePresence initial={false}>
          {state === "lock" && (
            <motion.div key="lock" className="meet-lock" {...screen}>
              <span className="meet-lock-time">9:41</span>
              <span className="meet-lock-date">Sunday</span>
            </motion.div>
          )}
          {ringing && (
            <motion.div key="ring" className="meet-incoming" {...screen}>
              <span className="meet-incoming-kind">Video call</span>
              <span className="meet-incoming-who">
                <span className="meet-rings">
                  <i />
                  <i />
                  <i />
                </span>
                <Face name="Nana" expression={surprised} />
              </span>
              <span className="meet-incoming-name">Nana</span>
              <span className="meet-incoming-buttons">
                <span className="meet-round meet-round-danger">
                  <span className="meet-down">
                    <MeetIcon name="handset" />
                  </span>
                </span>
                <motion.span
                  className="meet-round meet-round-ok"
                  animate={state === "answer" ? { scale: [1, 0.82, 1.08] } : { scale: 1 }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  <MeetIcon name="video" />
                </motion.span>
              </span>
            </motion.div>
          )}
          {inCall && (
            <motion.div key="call" className="meet-oncall" {...screen}>
              <span className="meet-oncall-bar">
                <span className="meet-oncall-pill">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="5" y="11" width="14" height="10" rx="2.5" />
                    <path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" />
                  </svg>
                  Call
                </span>
                <span className="meet-oncall-pill">{clock(seconds)}</span>
              </span>
              <span className="meet-oncall-face">
                <Face name="Nana" expression={happy} />
              </span>
              <span className="meet-self">
                <Face name="Zoe" expression={happy} />
              </span>
              <motion.span
                className="meet-round meet-round-danger meet-oncall-end"
                animate={state === "end" ? { scale: [1, 0.82, 1.05] } : { scale: 1 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <span className="meet-down">
                  <MeetIcon name="handset" />
                </span>
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function MeetMini({ playing }: MiniProps) {
  const step = useTimeline(BEATS, playing, REST);
  const seconds = useCycle(3600, 1000, playing, 12 * 60 + 48);
  return (
    <div className="meet-scene">
      <Stage step={step} seconds={seconds} />
      <Phone state={PHONE[step] ?? "lock"} seconds={seconds} />
    </div>
  );
}
