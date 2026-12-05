import type { CSSProperties } from "react";
import "./reel.css";

/**
 * Real screens, in motion. A miniature built from these shows the product's own pixels
 * (screenshots from its repo, see scripts/lab-assets.mjs) and never a redrawing: a phone or a
 * window whose screen changes, and a camera that moves over it.
 */

/** Where the camera looks: a point on the screen (0..1 each way) and how far it is zoomed in. */
export interface Cam {
  x: number;
  y: number;
  z: number;
}
export const WIDE: Cam = { x: 0.5, y: 0.5, z: 1 };

/** A pointer on a desktop screen, in screen coordinates (0..1). `click` rings once when it changes to a new number. */
export interface Pointer {
  x: number;
  y: number;
  click?: number;
}

function camStyle({ x, y, z }: Cam): CSSProperties {
  // Keep the focus point in the middle, without showing past the screen's edges.
  const clamp = (v: number) => Math.min(0, Math.max(1 - z, v));
  return {
    transform: `translate(${clamp(0.5 - x * z) * 100}%, ${clamp(0.5 - y * z) * 100}%) scale(${z})`,
    ["--z" as string]: z,
  };
}

/** The screens stacked; the current one fades in over the one before it. */
function Stack({ shots, index }: { shots: readonly string[]; index: number }) {
  return (
    <>
      {shots.map((src, i) => (
        <img key={src} className="reel-shot" data-on={i === index} src={src} alt="" decoding="async" draggable={false} />
      ))}
    </>
  );
}

/**
 * An iPhone showing real screenshots (720 × 1566). Its width is `--w` (in em; default 16em):
 * set it on `className` or `style`. Everything else scales from the width.
 */
export function Phone({
  shots,
  index = 0,
  className,
  style,
}: {
  shots: readonly string[];
  index?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={className ? `reel-phone ${className}` : "reel-phone"} style={style}>
      <div className="reel-screen">
        <Stack shots={shots} index={index} />
        <i className="reel-island" />
      </div>
    </div>
  );
}

/**
 * A desktop window showing real screenshots, all of one aspect ratio (`ratio` = width / height).
 * `bar` adds a plain title bar (for a web app, whose screenshots have no window of their own);
 * leave it out when the screenshots already include the app's window.
 */
export function Desktop({
  shots,
  index = 0,
  ratio,
  cam = WIDE,
  pointer,
  bar,
  dark,
  className,
  style,
}: {
  shots: readonly string[];
  index?: number;
  ratio: number;
  cam?: Cam;
  pointer?: Pointer;
  bar?: string;
  dark?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={className ? `reel-win ${className}` : "reel-win"} data-dark={dark || undefined} style={style}>
      {bar !== undefined && (
        <div className="reel-bar">
          <i />
          <i />
          <i />
          <span>{bar}</span>
        </div>
      )}
      <div className="reel-view" style={{ aspectRatio: String(ratio) }}>
        <div className="reel-cam" style={camStyle(cam)}>
          <Stack shots={shots} index={index} />
          {pointer && (
            <span className="reel-pointer" style={{ left: `${pointer.x * 100}%`, top: `${pointer.y * 100}%` }}>
              {pointer.click !== undefined && <i key={pointer.click} className="reel-click" />}
              <svg viewBox="0 0 20 24" aria-hidden="true">
                <path d="M2 1.5v18.2l4.6-4.3 3 7.1 3.1-1.3-3-7h6.6z" fill="#111" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
              </svg>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
