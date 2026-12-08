import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import iosSupport from "../../assets/pager/ios-shared-support.webp?url";
import iosThread from "../../assets/pager/ios-thread-shared.webp?url";
import { useTimeline } from "../hooks";
import { Phone } from "../Reel";
import type { MiniProps } from "../types";
import { Pointer } from "./glyphs";
import {
  ApprovalCard,
  Comment,
  Creature,
  Dock,
  EASE,
  List,
  MessageCard,
  p,
  REPLY,
  RunLine,
  Sidebar,
  ThreadHead,
  Toast,
  Toolbar,
} from "./parts";
import "./built.css";

/*
 * Pager for Mac, built in code at the real app's proportions: the window stands for the real
 * 1280 × 820 pt window and every size is a real point value (built.css). The shared support@
 * inbox, the refund thread open; Lena's comment asks Priya to refund and reply, which wakes the
 * Support agent. Only states the app has (pager/native/crates/pager-app/src/mail/):
 *
 *   0  START     the thread: Nadia's message, Lena's comment                         1.8 s
 *   1  RUN       the agent's run line: "Support agent is working on this · Running"   1.6 s
 *   2  TYPE      it parks for approval: the approval card, its reply writing in       3.4 s
 *   3  WAIT      "Support agent wants to reply", the reply, Reject / Approve  (rest)   1.8 s
 *   4  POINT     Priya's pointer comes to Approve                                     1.2 s
 *   5  PRESS     Approve pressed: it spins, the card goes inert                       0.9 s
 *   6  APPROVED  the answer replaces the run (running again), the toast "Approved"    1.5 s
 *   7  SENT      the reply goes out as the agent's: its message settles in the thread,
 *                the run reads "ran · Completed", the row becomes "Nadia, Support 2 /
 *                Agent: Hi Nadia…", 2 messages                                         1.7 s
 *   8  HOLD      the toast leaves; the answered thread holds                          2.4 s
 *   9  RESET     the run and the reply fold away, the row reads as before → 0          0.9 s
 */
const BEATS = [1800, 1600, 3400, 1800, 1200, 900, 1500, 1700, 2400, 900] as const;
const REST = 3;
const RUN = 1;
const TYPE = 2;
const POINT = 4;
const PRESS = 5;
const APPROVED = 6;
const SENT = 7;
const HOLD = 8;

/** The reply streaming into the card a few characters at a time while `active` and playing;
 *  all of it otherwise (the prerendered still). */
function useStream(text: string, active: boolean, playing: boolean): string {
  const [n, setN] = useState(text.length);
  useEffect(() => {
    if (active) setN(0);
    else setN(text.length);
  }, [active, text]);
  useEffect(() => {
    if (!active || !playing) return;
    let id = 0;
    // The card unfolds first; then the words come in, two or three characters at a time.
    const wait = window.setTimeout(() => {
      id = window.setInterval(() => {
        setN((c) => (c >= text.length ? c : Math.min(text.length, c + 2 + (c % 3 === 0 ? 1 : 0))));
      }, 46);
    }, 450);
    return () => {
      window.clearTimeout(wait);
      window.clearInterval(id);
    };
  }, [active, playing, text]);
  return text.slice(0, n);
}

/** Pager for iPhone on the same inbox (native/ios/shots.sh, via scripts/lab-assets.mjs). */
const IOS = [iosSupport, iosThread];

const WIN_W = 1280;

/** Where the pointer rests on Approve, in window points (measured once the card is laid out). */
function useTarget(el: RefObject<HTMLSpanElement | null>, win: RefObject<HTMLDivElement | null>, when: boolean) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!when || !el.current || !win.current) return;
    const w = win.current.getBoundingClientRect();
    const b = el.current.getBoundingClientRect();
    const k = WIN_W / w.width;
    setAt({ x: (b.left - w.left + b.width * 0.86) * k, y: (b.top - w.top + b.height * 0.64) * k });
  }, [when, el, win]);
  return at;
}

export function PagerBuilt({ playing }: MiniProps) {
  const step = useTimeline(BEATS, playing, REST);
  const typed = useStream(REPLY, step === TYPE, playing);
  const approveRef = useRef<HTMLSpanElement>(null);
  const winRef = useRef<HTMLDivElement>(null);

  const card = step >= TYPE && step <= PRESS;
  const run = step === RUN || (step >= APPROVED && step <= HOLD);
  const sent = step >= SENT && step <= HOLD;
  const pointer = step === POINT || step === PRESS;
  const target = useTarget(approveRef, winRef, step === POINT);

  return (
    <div className="pager-built">
      {/* The iPhone shows the support@ inbox, then the thread once the agent's reply is in. */}
      <Phone className="pg-phone" shots={IOS} index={sent ? 1 : 0} />
      <div className="pg-stage">
        <div className="pg-win" ref={winRef}>
          <span className="pg-lights">
            <i />
            <i />
            <i />
          </span>
          <Sidebar />
          <List sent={sent} />
          <section className="pg-reader">
            <Toolbar sent={sent} />
            <div className="pg-scroll">
              <div className="pg-col">
                <ThreadHead />
                <div className="pg-timeline">
                  <MessageCard seed="email:nadia@haddad.co" name="Nadia Haddad" address="nadia@haddad.co" time="5:17 PM" to="to Support">
                    <p>I was charged twice for the November invoice (INV-8812). Could you refund one of them?</p>
                    <p>Nadia</p>
                  </MessageCard>
                  <div className="pg-item">
                    <Comment />
                  </div>
                  <AnimatePresence initial={false}>
                    {run && (
                      <Fold key="run">
                        <RunLine done={sent} />
                      </Fold>
                    )}
                    {card && (
                      <Fold key="card">
                        <ApprovalCard typed={typed} hover={step === POINT} busy={step === PRESS} approveRef={approveRef} />
                      </Fold>
                    )}
                    {sent && (
                      <Fold key="reply" delay={0.15}>
                        <MessageCard seed="agent:agt_demo_support" name="Support" address="support@acme.test" time="5:44 PM" to="to Nadia">
                          {REPLY.split("\n\n").map((para) => (
                            <p key={para}>{para}</p>
                          ))}
                        </MessageCard>
                      </Fold>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
            <Dock />
          </section>

          <AnimatePresence>
            {(step === APPROVED || step === SENT) && (
              <motion.div
                key="toast"
                className="pg-toast-wrap"
                initial={{ opacity: 0, y: p(12) }}
                animate={{ opacity: 1, y: p(0), transition: { duration: 0.45, ease: EASE, delay: 0.2 } }}
                exit={{ opacity: 0, y: p(8), transition: { duration: 0.35, ease: EASE } }}
              >
                <Toast />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {pointer && target && (
              <motion.div
                key="pointer"
                className="pg-pointer"
                style={{ left: p(target.x), top: p(target.y) }}
                initial={{ opacity: 0, x: p(150), y: p(110) }}
                animate={{ opacity: 1, x: p(0), y: p(0), scale: step === PRESS ? [1, 0.86, 1] : 1 }}
                exit={{ opacity: 0, transition: { duration: 0.3 } }}
                transition={{
                  duration: 0.9,
                  ease: EASE,
                  scale: { duration: 0.28, times: [0, 0.4, 1] },
                  opacity: { duration: 0.3 },
                }}
              >
                <Pointer className="pg-arrow" />
                <Creature seed="user:usr_demo_priya" size={24} className="pg-pointer-face" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/** A timeline entry folding open and closed: its height, its 12 pt gap and its opacity together. */
function Fold({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <motion.div
      className="pg-item pg-fold"
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1, transition: { duration: 0.6, ease: EASE, delay } }}
      exit={{ height: 0, opacity: 0, transition: { duration: 0.5, ease: EASE } }}
    >
      {children}
    </motion.div>
  );
}
