import { MotionConfig, motion } from "motion/react";
import { useCallback, useState } from "react";
import { Face, happy, idle } from "../Face";
import { BLOG_BASE, contact, flagships, type PostLink, smallProjects } from "../projects";
import { Work, Writing } from "../sections/sections";
import { Bento } from "./Bento";
import { Hero } from "./Hero";
import { Arrow, ext } from "./shared";
import "./grid.css";

/** Direction A: a hero stage that takes turns, then a grid of live tiles. */
export function GridHome({ posts }: { posts: PostLink[] }) {
  const [detailOpen, setDetailOpen] = useState(false);
  const onOpenChange = useCallback((o: boolean) => setDetailOpen(o), []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid-home">
        <TopBar />
        <main id="main">
          <Hero held={detailOpen} />

          <section className="g-section" id="built" aria-labelledby="g-built-title">
            <h2 id="g-built-title" className="g-h2">
              What I'm building
            </h2>
            <Bento onOpenChange={onOpenChange} />
            <NoScriptDetails />
          </section>

          <section className="g-section g-section--tight" id="also" aria-labelledby="g-also-title">
            <h2 id="g-also-title" className="g-h3">
              Also built
            </h2>
            <ul className="g-rows">
              {smallProjects.map((s) => (
                <li key={s.name} className="g-row g-small">
                  <a
                    className="g-row-name"
                    href={s.url}
                    {...ext}
                    data-s-event="Project link click"
                    data-s-event-props={`project=${s.name}`}
                  >
                    {s.name}
                    <Arrow />
                  </a>
                  <span className="g-row-line">{s.line}</span>
                  {s.award && (
                    <a
                      className="g-chip g-chip--award g-chip--paper"
                      href={s.award.url}
                      {...ext}
                      data-s-event="Project award link click"
                      data-s-event-props={`project=${s.name}`}
                    >
                      {s.award.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <div className="g-shared">
            <Work />
            <Writing posts={posts} all={BLOG_BASE} />
          </div>

          <SayHi />
        </main>
        <footer className="g-foot">
          <span>© {new Date().getFullYear()} Nitish Sharma</span>
          <span>
            Built with{" "}
            <a className="g-inline" href="https://ottocode.io" {...ext}>
              otto
            </a>{" "}
            &amp; Astro
          </span>
        </footer>
      </div>
    </MotionConfig>
  );
}

function TopBar() {
  return (
    <header className="g-bar">
      <nav className="g-bar-in" aria-label="Main">
        <a href="/" className="g-brand">
          <Face name="Nitish" className="g-brand-face" />
          <span>
            nitish<span className="g-brand-tld">.sh</span>
          </span>
        </a>
        <div className="g-bar-links">
          <a className="g-bar-link g-bar-link--wide" href="#work">
            Work
          </a>
          <a className="g-bar-link g-bar-link--wide" href="#writing">
            Writing
          </a>
          <a className="g-bar-link" href={contact.resume} data-s-event="Resume click">
            Resume
          </a>
          <a className="g-pill" href="#hi">
            Say hi
          </a>
        </div>
      </nav>
    </header>
  );
}

/**
 * Without JavaScript a tile cannot open, so its link (#silo) lands here instead: everything
 * the detail dialog says, as plain text. Browsers with scripts never parse it.
 */
function NoScriptDetails() {
  return (
    <noscript>
      <div className="g-nojs">
        {flagships.map((p) => (
          <article key={p.id} id={p.id} className="g-nojs-item">
            <h3 className="g-tile-name">{p.name}</h3>
            <p>{p.line}</p>
            <ul>
              {p.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
            <p>
              {p.role}. {p.status}. {p.tech.join(", ")}.
            </p>
            {p.award && (
              <p>
                <a href={p.award.url}>{p.award.label}</a>
              </p>
            )}
            <p>
              {p.url && <a href={p.url}>{p.urlLabel}</a>}
              {p.repo && p.repo !== p.url && (
                <>
                  {" · "}
                  <a href={p.repo}>Source</a>
                </>
              )}
            </p>
          </article>
        ))}
      </div>
    </noscript>
  );
}

const PLATFORM: Record<string, string> = { GitHub: "github", X: "twitter", LinkedIn: "linkedin" };
const CROWD = ["Rae", "Pip", "Uma", "Nitish", "Kai", "Ada", "Tom"];

function SayHi() {
  return (
    <section className="g-section g-hi" id="hi" aria-labelledby="g-hi-title">
      <div className="g-crowd" aria-hidden="true">
        {CROWD.map((name) => (
          <Waver key={name} name={name} me={name === "Nitish"} />
        ))}
      </div>
      <h2 id="g-hi-title" className="g-hi-title">
        Say hi.
      </h2>
      <a
        className="g-email"
        href={`mailto:${contact.email}`}
        data-s-event="Contact link click"
        data-s-event-props="method=email"
      >
        {contact.email}
      </a>
      <ul className="g-socials">
        {contact.socials.map((s) => (
          <li key={s.label}>
            <a
              className="g-social"
              href={s.url}
              {...ext}
              data-s-event="Social link click"
              data-s-event-props={`platform=${PLATFORM[s.label] ?? s.label.toLowerCase()}`}
            >
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A face that smiles while you point at it (or touch it). */
function Waver({ name, me }: { name: string; me: boolean }) {
  const [hover, setHover] = useState(false);
  return (
    <motion.span
      className={me ? "g-wave g-wave--me" : "g-wave"}
      onHoverStart={() => setHover(true)}
      onHoverEnd={() => setHover(false)}
      onTapStart={() => setHover(true)}
      onTap={() => setTimeout(() => setHover(false), 900)}
      whileHover={{ y: -10 }}
      whileTap={{ y: -10 }}
      transition={{ type: "spring", stiffness: 400, damping: 18 }}
    >
      <Face name={name} expression={hover ? happy : idle} className="g-wave-face" />
    </motion.span>
  );
}
