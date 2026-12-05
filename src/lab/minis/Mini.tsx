import { useInView, useReducedMotion } from "motion/react";
import { type ComponentType, useRef } from "react";
import type { FlagshipId } from "../projects";
import { BunkMini } from "./BunkMini";
import { MeetMini } from "./MeetMini";
import { OttoMini } from "./OttoMini";
import { PagerMini } from "./PagerMini";
import { PulseMini } from "./PulseMini";
import { RivenMini } from "./RivenMini";
import { SiloBuilt } from "./silo/SiloBuilt";
import { TidesMini } from "./TidesMini";
import type { MiniProps } from "./types";
import "./mini.css";

const MINIS: Record<FlagshipId, ComponentType<MiniProps>> = {
  silo: SiloBuilt,
  riven: RivenMini,
  meet: MeetMini,
  pulse: PulseMini,
  otto: OttoMini,
  bunk: BunkMini,
  pager: PagerMini,
  tides: TidesMini,
};

/**
 * A project's live miniature, in its scaling frame. It plays while it is on screen and the
 * visitor has not asked for reduced motion; `play` narrows that further (a grid may play only
 * the tile under the pointer, a panel only the one in the middle of the screen).
 *
 * Width comes from the parent (the frame is 100% wide, 7:5). The frame is transparent.
 */
export function Mini({ id, play = true, className }: { id: FlagshipId; play?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduced = useReducedMotion();
  const playing = play && inView && !reduced;
  const Art = MINIS[id];
  return (
    <div ref={ref} className={className ? `mini mini-${id} ${className}` : `mini mini-${id}`} data-playing={playing} aria-hidden="true">
      <div className="mini-in">
        <Art playing={playing} />
      </div>
    </div>
  );
}
