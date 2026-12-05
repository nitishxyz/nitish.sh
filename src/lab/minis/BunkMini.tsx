import { useEffect, useRef } from "react";
import { rackSvg } from "./bunk/figures/rack.ts";
import { mountRack } from "./bunk/live/rack.ts";
import type { MiniProps } from "./types";
import "./bunk/iso.css";
import "./bunk/figures.css";
import "./bunk.css";

/*
 * bunk.host's Fig 1, "The bunk", run from the site's own code (src/lab/minis/bunk/, copied
 * from bunk-site): the SVG its build prerenders, and its live script (src/live/rack.ts), which
 * tours renting and ending machines. Built once here, so the prerendered HTML holds the
 * figure's own still: the lower berth running, the upper one free.
 */
const SVG = { __html: rackSvg() };

export function BunkMini({ playing }: MiniProps) {
  const stage = useRef<HTMLDivElement>(null);
  const live = useRef<ReturnType<typeof mountRack> | null>(null);
  const playingRef = useRef(playing);
  playingRef.current = playing;

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const rack = mountRack(el);
    rack.setPaused(!playingRef.current);
    live.current = rack;
    return () => {
      rack.destroy();
      live.current = null;
    };
  }, []);

  useEffect(() => {
    live.current?.setPaused(!playing);
  }, [playing]);

  return (
    <div className="bk-fit">
      <div ref={stage} className="iso-stage" data-figure="rack" dangerouslySetInnerHTML={SVG} />
    </div>
  );
}
