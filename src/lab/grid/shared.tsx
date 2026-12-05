import type { CSSProperties } from "react";
import type { Flagship } from "../projects";

export const EASE = [0.22, 1, 0.36, 1] as const;

/** A project's colours as CSS variables, for anything drawn on its block. */
export function blockVars(p: Flagship): CSSProperties {
  return {
    "--block": p.color.block,
    "--on": p.color.on,
    "--accent": p.color.accent,
    "--on-accent": p.color.onAccent,
  } as CSSProperties;
}

export const ext = { target: "_blank", rel: "noreferrer noopener" } as const;

/** The project's own link as an accent pill, or its status when there is nothing public yet. */
export function ProjectLink({ p, tabIndex }: { p: Flagship; tabIndex?: number }) {
  if (!p.url) return <span className="g-chip g-chip--status">{p.status}</span>;
  return (
    <a
      className="g-go"
      href={p.url}
      {...ext}
      tabIndex={tabIndex}
      data-s-event="Project link click"
      data-s-event-props={`project=${p.name}`}
    >
      {p.urlLabel ?? p.url.replace(/^https?:\/\//, "")}
      <Arrow />
    </a>
  );
}

export function Arrow() {
  return (
    <svg className="g-arrow" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
