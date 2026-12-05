import inbox from "../assets/pager/mail-inbox-light.webp?url";
import reply from "../assets/pager/mail-reply-light.webp?url";
import thread from "../assets/pager/mail-thread-light.webp?url";
import { useTimeline } from "./hooks";
import { type Cam, Desktop, type Pointer, WIDE } from "./Reel";
import type { MiniProps } from "./types";
import "./desk.css";

// Pager's mail client, as captured (2880 × 1800): the inbox, a thread opened, the reply.
const SHOTS = [inbox, thread, reply];

// Zooms stop exactly on a column divider, so nothing is ever sliced mid-word:
// READ = the list and the thread (the sidebar ends at 18.3% of the width),
// WRITE = the thread column alone (it starts at 48.9%), at the reply box.
const READ: Cam = { x: 0.5915, y: 0.4, z: 1.224 };
const WRITE: Cam = { x: 0.7445, y: 0.8, z: 1.957 };

interface Step {
  shot: number;
  cam: Cam;
  pointer: Pointer;
  ms: number;
}
/** Open the first thread, read it, press Reply all, send; then the inbox again. */
const STEPS: Step[] = [
  { shot: 0, cam: WIDE, pointer: { x: 0.62, y: 0.6 }, ms: 1500 },
  { shot: 0, cam: WIDE, pointer: { x: 0.36, y: 0.135 }, ms: 1000 },
  { shot: 1, cam: WIDE, pointer: { x: 0.36, y: 0.135, click: 1 }, ms: 900 },
  { shot: 1, cam: WIDE, pointer: { x: 0.36, y: 0.135 }, ms: 1700 },
  { shot: 1, cam: READ, pointer: { x: 0.36, y: 0.135 }, ms: 2600 },
  { shot: 1, cam: READ, pointer: { x: 0.875, y: 0.96 }, ms: 1100 },
  { shot: 2, cam: WRITE, pointer: { x: 0.875, y: 0.96, click: 2 }, ms: 2800 },
  { shot: 2, cam: WRITE, pointer: { x: 0.925, y: 0.953 }, ms: 1100 },
  { shot: 0, cam: WIDE, pointer: { x: 0.925, y: 0.953, click: 3 }, ms: 1300 },
];
const BEATS = STEPS.map((s) => s.ms);

export function PagerMini({ playing }: MiniProps) {
  const s = STEPS[useTimeline(BEATS, playing, 3)]!;
  return <Desktop className="desk" shots={SHOTS} index={s.shot} ratio={1680 / 1050} cam={s.cam} pointer={s.pointer} bar="mail.acme.test" />;
}
