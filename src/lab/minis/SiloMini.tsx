import split from "../assets/silo/agent-browser-split.webp?url";
import agent from "../assets/silo/agent-tab.webp?url";
import { useTimeline } from "./hooks";
import { type Cam, Desktop, WIDE } from "./Reel";
import type { MiniProps } from "./types";
import "./desk.css";

// Silo itself, from Nitish's screenshots: an agent tab, then an agent and a browser side by side.
// TODO(nitish): two screenshots taken for another purpose; a set made for this (a terminal, a
// split, the server keeping things alive) would tell Silo's story properly.
const SHOTS = [agent, split];

interface Step {
  shot: number;
  cam: Cam;
  ms: number;
}
const STEPS: Step[] = [
  { shot: 0, cam: WIDE, ms: 2200 },
  { shot: 0, cam: { x: 0.5, y: 0.2, z: 1.22 }, ms: 2800 },
  { shot: 1, cam: WIDE, ms: 2400 },
  { shot: 1, cam: { x: 0.25, y: 0.3, z: 1.9 }, ms: 2800 },
  { shot: 1, cam: { x: 0.75, y: 0.3, z: 1.9 }, ms: 2800 },
  { shot: 1, cam: WIDE, ms: 1200 },
];
const BEATS = STEPS.map((s) => s.ms);

export function SiloMini({ playing }: MiniProps) {
  const s = STEPS[useTimeline(BEATS, playing, 2)]!;
  return <Desktop className="desk desk-silo" dark shots={SHOTS} index={s.shot} ratio={1680 / 1100} cam={s.cam} />;
}
