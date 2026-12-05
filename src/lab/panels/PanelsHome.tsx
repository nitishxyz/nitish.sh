import {
  animate,
  MotionConfig,
  type MotionValue,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Face, happy, idle } from "../Face";
import { Mini } from "../minis/Mini";
import { BLOG_BASE, contact, type Flagship, flagships, type PostLink, smallProjects } from "../projects";
import { Work, Writing } from "../sections/sections";
import "./panels.css";

/**
 * Direction B: one full-bleed panel per flagship. The page has one fixed colour layer behind
 * everything; as a panel reaches the middle of the screen, the layer and the page's text
 * crossfade to that project's colours. Without JavaScript each panel paints its own colour.
 */

const EASE = [0.22, 1, 0.36, 1] as const;
/** The crossfade: slow at both ends, quick through the middle (where light meets dark). */
/** The page colour's crossfade (panels.css: .ph-bg and the top bar transition over the same time). */
const FADE_MS = 750;
const N = flagships.length;

/** Shown only without JavaScript: everything that arrives with motion is simply there. */
const NOSCRIPT = "<style>.ph [data-ph-reveal]{opacity:1!important;transform:none!important}</style>";

const socialKey: Record<string, string> = { GitHub: "github", X: "twitter", LinkedIn: "linkedin" };

/** Which section holds the middle of the screen: -1 the hero, 0..N-1 a panel, N the rest. */
function useActivePanel(panels: React.RefObject<(HTMLElement | null)[]>, live: boolean) {
  const [active, setActive] = useState(-1);
  useEffect(() => {
    if (!live) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const mid = window.innerHeight / 2;
      const list = panels.current;
      let next = -1;
      for (let i = 0; i < list.length; i++) {
        const r = list[i]?.getBoundingClientRect();
        if (!r) continue;
        if (r.top <= mid && r.bottom > mid) {
          next = i;
          break;
        }
        if (r.bottom <= mid) next = i + 1;
      }
      setActive(next);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      cancelAnimationFrame(frame);
    };
  }, [live, panels]);
  return active;
}

/**
 * Sets --ph-bg and --ph-ink on the root to the active section's colours. The background fades
 * by a CSS transition on the one fixed layer that paints it (cheap); the text colour changes
 * once, halfway through that fade. Animating both variables on the root every frame made the
 * whole page recalculate its styles each frame, which is what made scrolling heavy.
 */
function usePageColour(root: React.RefObject<HTMLElement | null>, active: number, live: boolean, reduced: boolean) {
  const first = useRef(true);
  useEffect(() => {
    const el = root.current;
    if (!live || !el) return;
    const page = getComputedStyle(el);
    const p = active >= 0 && active < N ? flagships[active] : undefined;
    const bg = p ? p.color.block : page.getPropertyValue("--paper").trim();
    const ink = p ? p.color.on : page.getPropertyValue("--ink").trim();
    el.style.setProperty("--ph-bg", bg);
    if (first.current || reduced) {
      first.current = false;
      el.style.setProperty("--ph-ink", ink);
      return;
    }
    const id = window.setTimeout(() => el.style.setProperty("--ph-ink", ink), FADE_MS / 2);
    return () => window.clearTimeout(id);
  }, [active, live, reduced, root]);
}

export function PanelsHome({ posts }: { posts: PostLink[] }) {
  const root = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLElement | null)[]>([]);
  const [live, setLive] = useState(false);
  const reduced = useReducedMotion() ?? false;
  useEffect(() => setLive(true), []);
  const active = useActivePanel(panels, live);
  usePageColour(root, active, live, reduced);
  const inPanels = live && active >= 0 && active < N;
  const moving = live && !reduced;

  const setPanel = useCallback((i: number, el: HTMLElement | null) => {
    panels.current[i] = el;
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={root} className={`ph${live ? " is-live" : ""}`}>
        <noscript dangerouslySetInnerHTML={{ __html: NOSCRIPT }} />
        <div className="ph-bg" aria-hidden="true" />

        <header className="ph-bar">
          <div className="ph-bar-in">
            <a href="/" className="ph-brand">
              <Face name="Nitish" className="ph-brand-face" />
              <span>nitish.sh</span>
            </a>
            {inPanels && (
              <span className="ph-count" aria-hidden="true">
                {active + 1}/{N}
              </span>
            )}
            <nav className="ph-links" aria-label="Main">
              <a href="#work" className="ph-link ph-link-wide">
                Work
              </a>
              <a href="#writing" className="ph-link ph-link-wide">
                Writing
              </a>
              <a href={contact.resume} className="ph-link" data-s-event="Resume click">
                Resume
              </a>
              <a href="#hi" className="ph-link ph-say">
                Say hi
              </a>
            </nav>
          </div>
          {live && (
            <div className={`ph-segs${inPanels ? " is-on" : ""}`} aria-hidden="true">
              {flagships.map((p, i) => (
                <i key={p.id} className={i === active ? "is-now" : i < active ? "is-past" : undefined} />
              ))}
            </div>
          )}
        </header>

        <Rail active={active} on={inPanels} />

        <main>
          <Hero />
          {flagships.map((p, i) => (
            <Panel
              key={p.id}
              p={p}
              index={i}
              active={live && active === i}
              peek={live && i === 0 && active === -1}
              moving={moving}
              setRef={setPanel}
            />
          ))}
          <After posts={posts} />
        </main>
      </div>
    </MotionConfig>
  );
}

function Hero() {
  return (
    <section className="ph-hero" id="top" aria-labelledby="ph-title">
      <motion.div
        data-ph-reveal=""
        className="ph-hero-face"
        initial={{ opacity: 0, y: 30, scale: 0.7 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
      >
        <Face name="Nitish" className="ph-face-xl" />
      </motion.div>
      <motion.h1
        data-ph-reveal=""
        id="ph-title"
        className="ph-title"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE, delay: 0.05 }}
      >
        Hi, I'm Nitish.
      </motion.h1>
      <motion.p
        data-ph-reveal=""
        className="ph-lede"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
      >
        Senior software engineer, mobile and full-stack.
      </motion.p>
      <nav className="ph-index" aria-label="Projects">
        {flagships.map((p, i) => (
          <motion.a
            key={p.id}
            data-ph-reveal=""
            href={`#${p.id}`}
            className="ph-pill"
            style={{ "--block": p.color.block, "--on": p.color.on, "--accent": p.color.accent } as CSSProperties}
            initial={{ opacity: 0, y: 28, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            whileHover={{ y: -4 }}
            transition={{ type: "spring", stiffness: 380, damping: 18, delay: 0.3 + i * 0.06 }}
          >
            <i className="ph-pill-dot" aria-hidden="true" />
            <b>{p.name}</b>
            <span>{p.builds}</span>
          </motion.a>
        ))}
      </nav>
    </section>
  );
}

/** One line of a panel's words: arrives in order as the words scroll into view. */
function Arrive({
  progress,
  i,
  moving,
  className,
  children,
}: {
  progress: MotionValue<number>;
  i: number;
  moving: boolean;
  className?: string;
  children: ReactNode;
}) {
  const start = i * 0.09;
  const opacity = useTransform(progress, [start, start + 0.45], [0, 1]);
  const y = useTransform(progress, [start, start + 0.45], [22, 0]);
  return (
    <motion.div className={className} style={moving ? { opacity, y } : undefined}>
      {children}
    </motion.div>
  );
}

function Panel({
  p,
  index,
  active,
  peek,
  moving,
  setRef,
}: {
  p: Flagship;
  index: number;
  active: boolean;
  peek: boolean;
  moving: boolean;
  setRef: (i: number, el: HTMLElement | null) => void;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const words = useRef<HTMLDivElement>(null);
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const { scrollYProgress: through } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const { scrollYProgress: read } = useScroll({ target: words, offset: ["start end", "start 0.72"] });

  const rise = useSpring(useTransform(enter, [0, 1], [150, 0]), { stiffness: 120, damping: 26, mass: 0.7 });
  const grow = useTransform(enter, [0, 1], [0.92, 1]);
  const nameY = useTransform(through, [0, 0.5, 1], [64, 0, -64]);

  const repo = p.repo && p.repo !== p.url ? p.repo : undefined;
  const style = {
    "--block": p.color.block,
    "--on": p.color.on,
    "--accent": p.color.accent,
    "--on-accent": p.color.onAccent,
  } as CSSProperties;

  let n = 0;
  return (
    <section
      ref={(el) => {
        ref.current = el;
        setRef(index, el);
      }}
      id={p.id}
      className={`ph-panel${index % 2 ? " is-flip" : ""}${peek ? " is-peek" : ""}`}
      style={style}
      aria-labelledby={`${p.id}-name`}
    >
      <div className="ph-panel-in">
        <motion.div className="ph-head" style={moving ? { y: nameY } : undefined}>
          <p className="ph-role">{p.role}</p>
          <h2 id={`${p.id}-name`} className="ph-name">
            {p.name}
          </h2>
        </motion.div>

        <motion.div className="ph-art" style={moving ? { y: rise, scale: grow } : undefined}>
          <Mini id={p.id} play={active} />
        </motion.div>

        <div className="ph-words" ref={words}>
          <Arrive progress={read} i={n++} moving={moving}>
            <p className="ph-line">{p.line}</p>
          </Arrive>
          <Arrive progress={read} i={n++} moving={moving}>
            <ul className="ph-points">
              {p.points.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <details className="ph-more">
              <summary>More</summary>
              <ul>
                {p.points.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </details>
          </Arrive>
          <Arrive progress={read} i={n++} moving={moving}>
            <ul className="ph-tech" aria-label="Built with">
              {p.tech.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </Arrive>
          {p.award && (
            <Arrive progress={read} i={n++} moving={moving}>
              <a
                className="ph-award"
                href={p.award.url}
                target="_blank"
                rel="noreferrer noopener"
                data-s-event="Project award link click"
                data-s-event-props={`project=${p.name}`}
              >
                <span aria-hidden="true">★</span> {p.award.label}
              </a>
            </Arrive>
          )}
          <Arrive progress={read} i={n++} moving={moving} className="ph-actions">
            {p.url && (
              <a
                className="ph-btn"
                href={p.url}
                target="_blank"
                rel="noreferrer noopener"
                data-s-event="Project link click"
                data-s-event-props={`project=${p.name}`}
              >
                {p.urlLabel ?? p.url} <span aria-hidden="true">↗</span>
              </a>
            )}
            {repo && (
              <a
                className="ph-btn ph-btn-quiet"
                href={repo}
                target="_blank"
                rel="noreferrer noopener"
                data-s-event="Project repo click"
                data-s-event-props={`project=${p.name}`}
              >
                Source <span aria-hidden="true">↗</span>
              </a>
            )}
            <p className={`ph-status${p.url ? "" : " is-solo"}`}>
              <i aria-hidden="true" />
              {p.status}
            </p>
          </Arrive>
        </div>
      </div>
    </section>
  );
}

/** Fixed at the right on wide screens: where you are, and a way to jump. */
function Rail({ active, on }: { active: number; on: boolean }) {
  return (
    <nav className={`ph-rail${on ? " is-on" : ""}`} aria-label="Projects, jump to">
      <p className="ph-rail-count" aria-hidden="true">
        <b>{on ? active + 1 : 1}</b>/{N}
      </p>
      <ol>
        {flagships.map((p, i) => (
          <li key={p.id}>
            <a href={`#${p.id}`} className="ph-rail-link" aria-current={on && i === active ? "true" : undefined}>
              <span className="ph-rail-name">{p.name}</span>
              <i className="ph-rail-mark" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** A face that smiles while you point at it (after Meet's Waver). */
function Waver({ name, delay, big }: { name: string; delay: number; big?: boolean }) {
  const [hover, setHover] = useState(false);
  return (
    <motion.span
      data-ph-reveal=""
      className={`ph-wave${big ? " is-big" : ""}`}
      onHoverStart={() => setHover(true)}
      onHoverEnd={() => setHover(false)}
      initial={{ opacity: 0, y: 24, scale: 0.8 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      whileHover={{ y: -8 }}
      transition={{ type: "spring", stiffness: 400, damping: 18, delay }}
    >
      <Face name={name} expression={hover ? happy : idle} className="ph-wave-face" />
    </motion.span>
  );
}

function postId(href: string) {
  return href.replace(/^\/blog\//, "").replace(/\/$/, "");
}

function After({ posts }: { posts: PostLink[] }) {
  const crowd = ["Rae", "Nana", "Pip", "Nitish", "Kai", "Uma", "Tom"];
  return (
    <div className="ph-after">
      <section className="ph-sec" aria-labelledby="also-title">
        <h2 id="also-title" className="ph-h2">
          Also built
        </h2>
        <ul className="ph-rows">
          {smallProjects.map((s) => (
            <li key={s.name} className="ph-small">
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer noopener"
                className="ph-small-name"
                data-s-event="Project link click"
                data-s-event-props={`project=${s.name}`}
              >
                {s.name} <span aria-hidden="true">↗</span>
              </a>
              <span className="ph-small-line">{s.line}</span>
              {s.award && (
                <a
                  className="ph-award ph-award-sm"
                  href={s.award.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  data-s-event="Project award link click"
                  data-s-event-props={`project=${s.name}`}
                >
                  <span aria-hidden="true">★</span> {s.award.label}
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>

      <div className="ph-shared">
        <Work />
        <Writing posts={posts} all={BLOG_BASE} />
      </div>

      <section className="ph-hi" id="hi" aria-labelledby="hi-title">
        <div className="ph-crowd" aria-hidden="true">
          {crowd.map((name, i) => (
            <Waver key={name} name={name} delay={i * 0.05} big={name === "Nitish"} />
          ))}
        </div>
        <h2 id="hi-title" className="ph-hi-title">
          Say hi.
        </h2>
        <a
          href={`mailto:${contact.email}`}
          className="ph-email"
          data-s-event="Contact link click"
          data-s-event-props="method=email"
        >
          {contact.email}
        </a>
        <p className="ph-socials">
          {contact.socials.map((s) => (
            <a
              key={s.label}
              href={s.url}
              target="_blank"
              rel="noreferrer noopener"
              className="ph-social"
              data-s-event="Social link click"
              data-s-event-props={`platform=${socialKey[s.label] ?? s.label.toLowerCase()}`}
            >
              {s.label}
            </a>
          ))}
        </p>
      </section>

      <footer className="ph-foot">
        <span>© {new Date().getFullYear()} Nitish Sharma</span>
        <span>
          Built with{" "}
          <a href="https://ottocode.io" target="_blank" rel="noreferrer noopener" className="ph-u">
            otto
          </a>{" "}
          &amp; Astro
        </span>
      </footer>
    </div>
  );
}
