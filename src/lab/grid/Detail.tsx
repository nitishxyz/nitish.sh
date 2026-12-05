import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Mini } from "../minis/Mini";
import type { Flagship } from "../projects";
import { Arrow, blockVars, EASE, ext, ProjectLink } from "./shared";

/**
 * A project opened: its tile grows into this sheet (the block and the miniature share a
 * layoutId with the tile's). A modal dialog: focus moves in and stays, Escape, the close
 * button and a click outside close it, and the page behind does not scroll. Full screen
 * on a phone.
 */
export function Detail({
  p,
  onClose,
  returnTo,
}: {
  p: Flagship;
  onClose: () => void;
  returnTo: () => HTMLElement | null;
}) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const returnRef = useRef(returnTo);
  returnRef.current = returnTo;

  useEffect(() => {
    const root = document.documentElement;
    const gap = window.innerWidth - root.clientWidth;
    const prev = { overflow: root.style.overflow, padding: root.style.paddingRight };
    root.style.overflow = "hidden";
    if (gap > 0) root.style.paddingRight = `${gap}px`;
    closeRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !sheetRef.current) return;
      const items = [...sheetRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")];
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && (document.activeElement === first || !sheetRef.current.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !sheetRef.current.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      root.style.overflow = prev.overflow;
      root.style.paddingRight = prev.padding;
      returnRef.current()?.focus({ preventScroll: true });
    };
  }, []);

  // Only ever rendered in the browser (it opens on a click or a hash), so this can read the screen.
  const [fullScreen] = useState(() => window.matchMedia("(max-width: 640px)").matches);
  const repo = p.repo && p.repo !== p.url ? p.repo : undefined;
  const fade = {
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.4, delay: 0.22, ease: EASE } },
    exit: { opacity: 0, transition: { duration: 0.12 } },
  };

  return (
    <div className="g-detail">
      <motion.div
        className="g-scrim"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: EASE }}
      />
      <div className="g-sheet-pos">
        <motion.div
          ref={sheetRef}
          layoutId={`g-block-${p.id}`}
          className="g-sheet"
          role="dialog"
          aria-modal="true"
          aria-labelledby="g-sheet-title"
          style={{ ...blockVars(p), borderRadius: fullScreen ? 0 : 28 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <motion.button
            ref={closeRef}
            type="button"
            className="g-close"
            onClick={onClose}
            aria-label="Close"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1, transition: { duration: 0.3, delay: 0.25, ease: EASE } }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </motion.button>

          <motion.div layoutId={`g-mini-${p.id}`} className="g-sheet-art" transition={{ duration: 0.5, ease: EASE }}>
            <Mini id={p.id} />
          </motion.div>

          <motion.div className="g-sheet-info" {...fade}>
            <h2 id="g-sheet-title" className="g-sheet-name">
              {p.name}
            </h2>
            <p className="g-sheet-line">{p.line}</p>
            <div className="g-sheet-chips">
              {p.url && <span className="g-chip g-chip--status">{p.status}</span>}
              {p.award && (
                <a
                  className="g-chip g-chip--award"
                  href={p.award.url}
                  {...ext}
                  data-s-event="Project award link click"
                  data-s-event-props={`project=${p.name}`}
                >
                  {p.award.label}
                  <Arrow />
                </a>
              )}
            </div>
            <div className="g-sheet-links">
              <ProjectLink p={p} />
              {repo && (
                <a
                  className="g-go g-go--quiet"
                  href={repo}
                  {...ext}
                  data-s-event="Project link click"
                  data-s-event-props={`project=${p.name}`}
                >
                  Source
                  <Arrow />
                </a>
              )}
            </div>
            <ul className="g-sheet-points">
              {p.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
            <dl className="g-sheet-facts">
              <div>
                <dt>Role</dt>
                <dd>{p.role}</dd>
              </div>
              <div>
                <dt>Made with</dt>
                <dd className="g-tech">
                  {p.tech.map((t) => (
                    <span key={t} className="g-chip">
                      {t}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
