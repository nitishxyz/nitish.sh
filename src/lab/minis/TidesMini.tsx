import eat from "../assets/tides/dark-eat.webp?url";
import evening from "../assets/tides/dark-evening-settled.webp?url";
import moveIdle from "../assets/tides/dark-move-idle.webp?url";
import moveRunning from "../assets/tides/dark-move-running.webp?url";
import rest from "../assets/tides/dark-rest-plain.webp?url";
import sky from "../assets/tides/dark-sky.webp?url";
import today from "../assets/tides/dark-today.webp?url";
import why from "../assets/tides/dark-why.webp?url";
import { useTimeline } from "./hooks";
import { Phone } from "./Reel";
import type { MiniProps } from "./types";
import "./phones.css";

// The current iOS build, in its night theme. Left: why the day reads as it does, and the sky.
// Middle: the day's word, then the evening with the three things done. Right: the three small
// things, one after another.
const LEFT = [why, sky];
const MIDDLE = [today, evening];
const RIGHT = [eat, moveIdle, moveRunning, rest];

const STEPS = [
  { at: [0, 0, 0], ms: 2200 },
  { at: [0, 0, 1], ms: 1500 },
  { at: [0, 0, 2], ms: 2000 },
  { at: [0, 0, 3], ms: 2000 },
  { at: [0, 1, 3], ms: 2400 },
  { at: [1, 1, 3], ms: 2600 },
  { at: [1, 0, 3], ms: 1400 },
  { at: [1, 0, 0], ms: 1400 },
  { at: [0, 0, 0], ms: 600 },
] as const;
const BEATS = STEPS.map((s) => s.ms);

export function TidesMini({ playing }: MiniProps) {
  const [l, m, r] = STEPS[useTimeline(BEATS, playing, 0)]!.at;
  return (
    <div className="phones phones-night">
      <Phone className="phones-side reel-float" shots={LEFT} index={l} />
      <Phone className="phones-main reel-float" shots={MIDDLE} index={m} />
      <Phone className="phones-side reel-float" shots={RIGHT} index={r} />
    </div>
  );
}
