import { type ReactNode, useId } from "react";

/*
 * Silo's interface glyphs, redrawn from the screenshots (they are Lucide's shapes: 24 × 24,
 * 2-unit round strokes). Drawn at their real size, 12–16 px, by the CSS.
 */
export type Glyph =
  | "laptop"
  | "sparkles"
  | "terminal"
  | "layers"
  | "gear"
  | "plus"
  | "chevronDown"
  | "chevronUp"
  | "chevronLeft"
  | "chevronRight"
  | "reload"
  | "lock"
  | "folder"
  | "compare"
  | "history"
  | "comment"
  | "columns"
  | "rows"
  | "expand"
  | "close"
  | "brain"
  | "pencil"
  | "file"
  | "todo"
  | "circle"
  | "check"
  | "arrowUp"
  | "arrowRight"
  | "dots"
  | "sun"
  | "menu"
  | "activity"
  | "fileText"
  | "message"
  | "ring";

const PATHS: Record<Glyph, ReactNode> = {
  laptop: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M2 20h20" />
    </>
  ),
  sparkles: (
    <>
      <path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0l1.58 6.14a2 2 0 0 0 1.44 1.44l6.14 1.58a.5.5 0 0 1 0 .96l-6.14 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0Z" />
      <path d="M20 3v4M22 5h-4" />
    </>
  ),
  terminal: (
    <>
      <rect x="2.5" y="4.5" width="19" height="15" rx="3" />
      <path d="m7 10 2 2-2 2M11.5 14.5H15" />
    </>
  ),
  layers: (
    <>
      <path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
      <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65M22 12.65l-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
    </>
  ),
  gear: (
    <>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  plus: <path d="M5 12h14M12 5v14" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  chevronUp: <path d="m18 15-6-6-6 6" />,
  chevronLeft: <path d="m15 18-6-6 6-6" />,
  chevronRight: <path d="m9 18 6-6-6-6" />,
  reload: (
    <>
      <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M7.5 11V7.5a4.5 4.5 0 0 1 9 0V11" />
    </>
  ),
  folder: (
    <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
  ),
  compare: (
    <>
      <circle cx="5" cy="6" r="3" />
      <path d="M12 6h5a2 2 0 0 1 2 2v7M15 9l-3-3 3-3" />
      <circle cx="19" cy="18" r="3" />
      <path d="M12 18H7a2 2 0 0 1-2-2V9M9 15l3 3-3 3" />
    </>
  ),
  history: (
    <>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5M12 7v5l4 2" />
    </>
  ),
  comment: (
    <>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
      <path d="M12 7v6M9 10h6" />
    </>
  ),
  columns: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M12 3v18" />
    </>
  ),
  rows: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 12h18" />
    </>
  ),
  expand: <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  brain: (
    <>
      <path d="M12 5a3 3 0 1 0-6 .13 4 4 0 0 0-2.52 5.77 4 4 0 0 0 .55 6.59A4 4 0 1 0 12 18Z" />
      <path d="M12 5a3 3 0 1 1 6 .13 4 4 0 0 1 2.52 5.77 4 4 0 0 1-.55 6.59A4 4 0 1 1 12 18Z" />
      <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4M12 5v13" />
    </>
  ),
  pencil: (
    <>
      <path d="M21.17 6.81a1 1 0 0 0-3.98-3.98L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5Z" />
      <path d="m15 5 4 4" />
    </>
  ),
  file: (
    <>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    </>
  ),
  todo: (
    <>
      <path d="m3 6 2 2 4-4M3 17l2 2 4-4M13 6h8M13 12h8M13 18h8" />
    </>
  ),
  circle: <circle cx="12" cy="12" r="9" />,
  check: <path d="M20 6 9 17l-5-5" />,
  arrowUp: <path d="m5 12 7-7 7 7M12 19V5" />,
  arrowRight: <path d="M5 12h14M12 5l7 7-7 7" />,
  dots: (
    <>
      <circle cx="12" cy="5" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="12" cy="19" r="1" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </>
  ),
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  activity: (
    <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
  ),
  fileText: (
    <>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4M16 13H8M16 17H8M10 9H8" />
    </>
  ),
  message: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />,
  ring: <circle cx="12" cy="12" r="8" strokeWidth="4" />,
};

/** One glyph. Its box size and colour come from the CSS class (`sb-g` + a size class). */
export function G({ g, className }: { g: Glyph; className?: string }) {
  return (
    <svg
      className={className ? `sb-g ${className}` : "sb-g"}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[g]}
    </svg>
  );
}

/** The working spinner of the screenshots: eight short spokes, one bright, stepping round. */
export function Spokes({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `sb-g sb-spokes ${className}` : "sb-g sb-spokes"}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => (
        <path key={a} d="M12 2.5v4.5" transform={`rotate(${a} 12 12)`} opacity={0.25 + (i / 7) * 0.75} />
      ))}
    </svg>
  );
}

/** Pulse's favicon and logo: a ring of green, violet and blue. */
export function PulseRing({ className }: { className?: string }) {
  return (
    <svg className={className ? `sb-g ${className}` : "sb-g"} viewBox="0 0 24 24" fill="none" strokeWidth="4.5" aria-hidden="true">
      <circle cx="12" cy="12" r="7.5" stroke="#4cd07d" strokeDasharray="18 47.2" />
      <circle cx="12" cy="12" r="7.5" stroke="#8b6cff" strokeDasharray="0 18 15 47.2" />
      <circle cx="12" cy="12" r="7.5" stroke="#3f7cff" strokeDasharray="0 33 14.2 47.2" />
    </svg>
  );
}

/** Silo's mark (assets/brand/silo-mark-gradient.svg in the silo repo). */
export function SiloMark({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={className} viewBox="20 13 42 56" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="15" x2="0" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#8FD8FF" />
          <stop offset="0.45" stopColor="#8B7BFF" />
          <stop offset="1" stopColor="#3D63FF" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="44" y1="15" x2="58" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F4F0FF" />
          <stop offset="0.5" stopColor="#A996FF" />
          <stop offset="1" stopColor="#4A5BF0" />
        </linearGradient>
      </defs>
      <path
        d="m44.25 15.53c-0.17-0.04-0.26 0.16-0.26 0.43l-0.13 50.98c0 0.2 0.1 0.31 0.27 0.33 0.48 0.05 1.05 0.01 1.52-0.12l12.59-3.82c0.64-0.18 1.07-0.77 1.07-1.43v-31.1c0-9.49-8.05-13.28-15.06-15.27z"
        fill={`url(#${id}b)`}
      />
      <g fill={`url(#${id}s)`}>
        <path d="m40.98 16.06c0-0.36-0.26-0.65-0.62-0.65-0.51-0.02-1.01 0.11-1.46 0.36l-10.51 5.96c-3.43 1.97-5.52 5.64-5.56 9.56-0.02 1.03 0.91 1.63 1.84 1.36l14.52-4.59c1.06-0.32 1.73-1.26 1.73-2.35l0.06-9.65z" />
        <path d="m40.9 32.29c0.01-1.11-1.02-1.77-2.05-1.49l-14.42 4.17c-1.06 0.3-1.73 1.25-1.73 2.35l-0.03 5.62c-0.01 0.87 0.79 1.46 1.62 1.3l14.78-2.86c1.08-0.2 1.8-1.11 1.8-2.21l0.03-6.88z" />
        <path d="m40.87 45.47c0-1.07-0.96-1.75-1.98-1.59l-14.67 2.66c-0.98 0.16-1.58 1-1.58 2v5.7c0 0.82 0.72 1.39 1.51 1.32l14.73-1.3c1.14-0.11 1.98-1.06 1.98-2.24l0.01-6.55z" />
        <path d="m40.86 58.44c0-1.11-0.95-1.92-2.02-1.86l-14.93 0.75c-0.76 0.03-1.27 0.57-1.27 1.31v2.49c0 1.06 0.73 1.92 1.73 2.22 4.93 1.59 11.14 3.12 15.24 3.9 0.35 0.06 0.72 0.06 0.98 0.04 0.15-0.02 0.26-0.15 0.26-0.35l0.01-8.5z" />
      </g>
    </svg>
  );
}
