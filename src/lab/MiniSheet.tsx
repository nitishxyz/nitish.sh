import { useInView, useReducedMotion } from "motion/react";
import { type ComponentType, useRef } from "react";
import { Mini } from "./minis/Mini";
import { SiloMini } from "./minis/SiloMini";
import type { MiniProps } from "./minis/types";
import { type Flagship, flagship, flagships } from "./projects";

const WIDTHS = [300, 520, 900];

function Block({ p, w, children }: { p: Flagship; w: number; children: React.ReactNode }) {
  return (
    <div style={{ width: w, maxWidth: "100%" }}>
      <div style={{ background: p.color.block, color: p.color.on, borderRadius: 28, padding: w / 18 }}>{children}</div>
      <small style={{ color: "var(--muted)" }}>{w}px</small>
    </div>
  );
}

/** A miniature that is not in `<Mini>` yet, in the same frame. */
function Candidate({ id, Art }: { id: string; Art: ComponentType<MiniProps> }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduced = useReducedMotion();
  const playing = inView && !reduced;
  return (
    <div ref={ref} className={`mini mini-${id}`} data-playing={playing} aria-hidden="true">
      <div className="mini-in">
        <Art playing={playing} />
      </div>
    </div>
  );
}

const heading = { font: "680 22px var(--font)", margin: "0 0 16px" } as const;
const row = { display: "flex", gap: 24, alignItems: "flex-start", flexWrap: "wrap" } as const;

/**
 * Every miniature at the three widths it has to work at, on its colour block. For checking them.
 * Below them, other versions kept for comparison with the one in use.
 */
export function MiniSheet() {
  const candidates: { id: "silo"; note: string; Art: ComponentType<MiniProps> }[] = [
    { id: "silo", note: "from screenshots (the version before the built one)", Art: SiloMini },
  ];
  return (
    <main style={{ padding: 32, display: "grid", gap: 48 }}>
      {flagships.map((p) => (
        <section key={p.id} id={p.id}>
          <h2 style={heading}>{p.name}</h2>
          <div style={row}>
            {WIDTHS.map((w) => (
              <Block key={w} p={p} w={w}>
                <Mini id={p.id} />
              </Block>
            ))}
          </div>
        </section>
      ))}
      {candidates.map(({ id, note, Art }) => (
        <section key={id} id={`${id}-other`}>
          <h2 style={heading}>
            {flagship(id).name}, {note}
          </h2>
          <div style={row}>
            {WIDTHS.map((w) => (
              <Block key={w} p={flagship(id)} w={w}>
                <Candidate id={id} Art={Art} />
              </Block>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
