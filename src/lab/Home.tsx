import { useEffect, useState } from "react";
import { GridHome } from "./grid/GridHome";
import { PanelsHome } from "./panels/PanelsHome";
import type { PostLink } from "./projects";

export type View = "grid" | "panels";
/** Where the choice is kept. The head script in LabLayout reads it too (to hide a flash). */
export const VIEW_KEY = "home-view";

/**
 * The homepage, in the view the visitor picked. The server renders panels (the default); a
 * visitor who chose the grid before gets it right after hydration (the head script keeps the
 * panels hidden until then). Switching replaces the view in place: same URL, back to the top.
 */
export function Home({ posts }: { posts: PostLink[] }) {
  const [view, setView] = useState<View>("panels");

  useEffect(() => {
    try {
      if (localStorage.getItem(VIEW_KEY) === "grid") setView("grid");
    } catch {
      // No storage: panels it is.
    }
  }, []);

  // Show the page once the view on screen is the one wanted.
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.view !== "grid" || view === "grid") html.dataset.viewReady = "";
  }, [view]);

  const pick = (next: View) => {
    if (next === view) return;
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      // Remembered for this visit only.
    }
    document.documentElement.dataset.view = next;
    window.scrollTo({ top: 0, behavior: "instant" });
    setView(next);
  };

  return (
    <>
      {view === "grid" ? <GridHome posts={posts} /> : <PanelsHome posts={posts} />}
      <ViewSwitch view={view} onPick={pick} />
    </>
  );
}

function ViewSwitch({ view, onPick }: { view: View; onPick: (v: View) => void }) {
  return (
    <div className="view-switch" role="group" aria-label="Homepage view">
      <button
        type="button"
        aria-label="Grid view"
        title="Grid view"
        aria-pressed={view === "grid"}
        onClick={() => onPick("grid")}
        data-s-event="View switch click"
        data-s-event-props="view=grid"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <rect x="1.5" y="1.5" width="5.6" height="5.6" rx="1.6" fill="currentColor" />
          <rect x="8.9" y="1.5" width="5.6" height="5.6" rx="1.6" fill="currentColor" />
          <rect x="1.5" y="8.9" width="5.6" height="5.6" rx="1.6" fill="currentColor" />
          <rect x="8.9" y="8.9" width="5.6" height="5.6" rx="1.6" fill="currentColor" />
        </svg>
      </button>
      <button
        type="button"
        aria-label="Panels view"
        title="Panels view"
        aria-pressed={view === "panels"}
        onClick={() => onPick("panels")}
        data-s-event="View switch click"
        data-s-event-props="view=panels"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <rect x="1.5" y="1.5" width="13" height="5.6" rx="1.6" fill="currentColor" />
          <rect x="1.5" y="8.9" width="13" height="5.6" rx="1.6" fill="currentColor" />
        </svg>
      </button>
    </div>
  );
}
