import { AnimatePresence, motion } from "motion/react";
import { type MouseEvent, useCallback, useEffect, useRef, useState } from "react";
import { Mini } from "../minis/Mini";
import { type Flagship, type FlagshipId, flagships } from "../projects";
import { Detail } from "./Detail";
import { blockVars, EASE } from "./shared";

/**
 * How big each tile is. Silo is the large one: it is the biggest of the builds and its
 * scene has the most to show. otto is wide on a full grid: open source, live, and the
 * thing this site was built with. Everything else, and any project added later, is a
 * regular tile. On two columns Tides closes the grid as a wide tile instead.
 */
const SIZE: Partial<Record<FlagshipId, string>> = {
  silo: "g-tile--big",
  otto: "g-tile--wide",
  tides: "g-tile--end",
};

const isFlagship = (h: string): h is FlagshipId => flagships.some((f) => f.id === h);
const hashId = () => {
  const h = decodeURIComponent(window.location.hash.slice(1));
  return isFlagship(h) ? h : null;
};

/**
 * The grid of live tiles. Every miniature on screen plays (`<Mini>` stops the ones scrolled
 * away). The tile under the pointer or with focus lifts; on touch, the one nearest the middle.
 * Opening a tile grows it into the detail dialog (shared layout), and puts it in the hash.
 */
export function Bento({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
  const [hot, setHot] = useState<FlagshipId | null>(null);
  const [open, setOpen] = useState<FlagshipId | null>(null);
  const tileRefs = useRef<Partial<Record<FlagshipId, HTMLAnchorElement | null>>>({});
  const pushed = useRef(false);

  useEffect(() => onOpenChange(open !== null), [open, onOpenChange]);

  // The hash is the open project: on load, and when Back or Forward changes it.
  useEffect(() => {
    const sync = () => {
      const id = hashId();
      setOpen(id);
      if (!id) pushed.current = false;
    };
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  const openTile = (e: MouseEvent, id: FlagshipId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // let a new tab open the link
    e.preventDefault();
    window.history.pushState(null, "", `#${id}`);
    pushed.current = true;
    setOpen(id);
  };

  const close = useCallback(() => {
    if (pushed.current) {
      window.history.back(); // popstate closes it
      return;
    }
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    setOpen(null);
  }, []);

  // On touch there is no pointer to follow: the tile nearest the middle of the screen plays.
  useEffect(() => {
    const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
    let raf = 0;
    const pickMiddle = () => {
      raf = 0;
      const mid = window.innerHeight / 2;
      let best: FlagshipId | null = null;
      let bestD = Number.POSITIVE_INFINITY;
      for (const f of flagships) {
        const r = tileRefs.current[f.id]?.getBoundingClientRect();
        if (!r || r.bottom < 0 || r.top > window.innerHeight) continue;
        const d = Math.abs(r.top + r.height / 2 - mid);
        if (d < bestD) {
          bestD = d;
          best = f.id;
        }
      }
      setHot(best);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(pickMiddle);
    };
    const attach = () => {
      if (hover.matches) return () => {};
      pickMiddle();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      return () => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        cancelAnimationFrame(raf);
        raf = 0;
      };
    };
    let detach = attach();
    const onChange = () => {
      detach();
      setHot(null);
      detach = attach();
    };
    hover.addEventListener("change", onChange);
    return () => {
      detach();
      hover.removeEventListener("change", onChange);
    };
  }, []);

  const current = open ? flagships.find((f) => f.id === open) : undefined;

  return (
    <>
      <ul className="g-bento">
        {flagships.map((p) => (
          <Tile
            key={p.id}
            p={p}
            playing={hot === p.id && open === null}
            live={open === null}
            hidden={open === p.id}
            linkRef={(el) => {
              tileRefs.current[p.id] = el;
            }}
            onOpen={(e) => openTile(e, p.id)}
            onWake={() => setHot(p.id)}
            onSleep={() => setHot((h) => (h === p.id ? null : h))}
          />
        ))}
      </ul>
      <AnimatePresence>
        {current && (
          <Detail key={current.id} p={current} onClose={close} returnTo={() => tileRefs.current[current.id] ?? null} />
        )}
      </AnimatePresence>
    </>
  );
}

function Tile({
  p,
  playing,
  live,
  hidden,
  linkRef,
  onOpen,
  onWake,
  onSleep,
}: {
  p: Flagship;
  /** Lifted: under the pointer or focused (on touch, the tile nearest the middle of the screen). */
  playing: boolean;
  /** Whether its miniature may run. Every tile on screen runs; none while a detail is open. */
  live: boolean;
  hidden: boolean;
  linkRef: (el: HTMLAnchorElement | null) => void;
  onOpen: (e: MouseEvent) => void;
  onWake: () => void;
  onSleep: () => void;
}) {
  return (
    <li className={`g-tile ${SIZE[p.id] ?? ""}`} data-playing={playing}>
      <a
        ref={linkRef}
        href={`#${p.id}`}
        className="g-tile-link"
        aria-haspopup="dialog"
        onClick={onOpen}
        onPointerEnter={(e) => e.pointerType === "mouse" && onWake()}
        onPointerLeave={(e) => e.pointerType === "mouse" && onSleep()}
        onFocus={onWake}
        onBlur={onSleep}
      >
        <motion.div
          layoutId={`g-block-${p.id}`}
          className="g-tile-block"
          style={{ ...blockVars(p), borderRadius: 28, opacity: hidden ? 0 : 1 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <motion.div layoutId={`g-mini-${p.id}`} className="g-tile-art" transition={{ duration: 0.5, ease: EASE }}>
            <Mini id={p.id} play={live} />
          </motion.div>
          <div className="g-tile-text">
            <h3 className="g-tile-name">{p.name}</h3>
            <p className="g-tile-line">{p.line}</p>
            <p className="g-chip g-chip--status">{p.status}</p>
          </div>
        </motion.div>
      </a>
    </li>
  );
}
