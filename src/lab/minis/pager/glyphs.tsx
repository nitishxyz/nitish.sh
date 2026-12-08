import type { ReactNode } from "react";

/*
 * Pager for Mac's glyphs, copied from the app's own assets (pager/native/crates/pager-app/
 * assets/icons: Lucide's 24-unit round strokes, Ionicons' hand at 512). Drawn at their real size
 * (14–18 pt) by the CSS; the colour is currentColor.
 */
export type Glyph =
  | "x"
  | "checkCheck"
  | "check"
  | "mail"
  | "reply"
  | "replyAll"
  | "forward"
  | "userPlus"
  | "refresh"
  | "inbox"
  | "gallery"
  | "fileText"
  | "at"
  | "clock"
  | "send"
  | "alert"
  | "trash"
  | "upDown"
  | "lock"
  | "sparkles"
  | "message"
  | "spinner"
  | "hand";

const LUCIDE: Record<Exclude<Glyph, "hand" | "spinner">, ReactNode> = {
  x: <path d="M18 6 6 18M6 6l12 12" />,
  checkCheck: <path d="M18 6 7 17l-5-5M22 10l-7.5 7.5L13 16" />,
  check: <path d="M20 6 9 17l-5-5" />,
  mail: (
    <>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </>
  ),
  reply: (
    <>
      <polyline points="9 17 4 12 9 7" />
      <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
    </>
  ),
  replyAll: (
    <>
      <polyline points="7 17 2 12 7 7" />
      <polyline points="12 17 7 12 12 7" />
      <path d="M22 18v-2a4 4 0 0 0-4-4H7" />
    </>
  ),
  forward: (
    <>
      <polyline points="15 17 20 12 15 7" />
      <path d="M4 18v-2a4 4 0 0 1 4-4h12" />
    </>
  ),
  userPlus: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M19 8v6M22 11h-6" />
    </>
  ),
  refresh: (
    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5" />
  ),
  inbox: (
    <>
      <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </>
  ),
  gallery: (
    <>
      <path d="M7 2h10M5 6h14" />
      <rect width="18" height="12" x="3" y="10" rx="2" />
    </>
  ),
  fileText: (
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8" />
  ),
  at: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  send: (
    <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11zM21.854 2.147l-10.94 10.939" />
  ),
  alert: <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01" />,
  trash: <path d="M10 11v6M14 11v6M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />,
  upDown: <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />,
  lock: (
    <>
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </>
  ),
  sparkles: (
    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
  ),
  message: (
    <path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719M8 12h.01M12 12h.01M16 12h.01" />
  ),
};

/** A glyph in a box sized by `className` (pg-i<N>). */
export function G({ g, className }: { g: Glyph; className?: string }) {
  const cls = className ? `pg-g ${className}` : "pg-g";
  if (g === "hand") {
    return (
      <svg className={cls} viewBox="0 0 512 512" fill="none" stroke="currentColor" strokeWidth="32" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M80 320V144a32 32 0 0 1 32-32h0a32 32 0 0 1 32 32v112m0 0V80a32 32 0 0 1 32-32h0a32 32 0 0 1 32 32v160m64 1V96a32 32 0 0 1 32-32h0a32 32 0 0 1 32 32v224m-128-80V48a32 32 0 0 1 32-32h0a32 32 0 0 1 32 32v192" />
        <path d="M80 320c0 117.4 64 176 152 176s123.71-39.6 144-88l52.71-144c6.66-18.05 3.64-34.79-11.87-43.6h0c-15.52-8.82-35.91-4.28-44.31 11.68L336 320" />
      </svg>
    );
  }
  if (g === "spinner") {
    return (
      <svg className={`${cls} pg-spin`} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <path d="M8 1.75v2M12.42 3.58 11 5M14.25 8h-2M12.42 12.42 11 11M8 14.25v-2M3.58 12.42 5 11M1.75 8h2M3.58 3.58 5 5" />
      </svg>
    );
  }
  return (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {LUCIDE[g]}
    </svg>
  );
}

/** Pager's mark (packages/ui/src/brand/mark.svg, as the app embeds it), 864 × 452. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="80 286 864 452" aria-hidden="true">
      <defs>
        <linearGradient id="pg-mark" gradientUnits="userSpaceOnUse" x1="170" y1="0" x2="854" y2="0">
          <stop offset="0.1" stopColor="#FFC53D" />
          <stop offset="0.9" stopColor="#FF8A65" />
        </linearGradient>
      </defs>
      <path fill="url(#pg-mark)" d="M452.8 340.2A91.2 91.2 0 0 0 571.2 340.2A226 226 0 1 1 571.2 683.8A91.2 91.2 0 0 0 452.8 683.8A226 226 0 1 1 452.8 340.2Z" />
      <path fill="#140F06" d="M375 445.6L433 477.2L433 562A29 29 0 0 1 375 562Z" />
      <path fill="#140F06" d="M649 445.6L591 477.2L591 562A29 29 0 0 0 649 562Z" />
    </svg>
  );
}

/** The macOS arrow pointer. */
export function Pointer({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 17 25" aria-hidden="true">
      <path d="M1.5 1.5v19.2l4.6-4.4 3 7 3-1.3-3-6.8h6.3z" fill="#111" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}
