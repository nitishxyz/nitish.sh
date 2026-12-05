import type { CSSProperties } from "react";
import { contact, jobs, type PostLink } from "../projects";
import "./sections.css";

/*
 * The parts both homepages and the blog share: Work, Writing, a post card. No state and no
 * effects, so they render the same from React and straight from an .astro file.
 */

const ext = { target: "_blank", rel: "noreferrer noopener" } as const;

function Arrow({ out }: { out?: boolean }) {
  return (
    <svg className="s-arrow" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d={out ? "M5 11 11 5M6 5h5v5" : "M3 8h10M9 4l4 4-4 4"}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** "2022 — 2025" as its two years. */
function years(period: string): [string, string] {
  const [from = "", to = ""] = period.split("—").map((s) => s.trim());
  return [from, to];
}

/** Where I have worked: one card per job, the latest first and in ink. */
export function Work() {
  return (
    <section className="s-sec" id="work" aria-labelledby="s-work-title">
      <header className="s-head">
        <h2 id="s-work-title" className="s-title">
          Work
        </h2>
        <a className="s-pill" href={contact.resume} data-s-event="Resume click">
          Full resume <Arrow />
        </a>
      </header>
      <ol className="s-jobs">
        {jobs.map((j) => {
          const [from, to] = years(j.period);
          const inner = (
            <>
              <span className="s-job-top">
              {j.logo ? (
                <img className="s-job-logo" src={j.logo} alt="" width={40} height={40} loading="lazy" decoding="async" />
              ) : (
                <span className="s-job-logo s-job-logo--letter" aria-hidden="true">
                  {j.company[0]}
                </span>
              )}
              <span className="s-job-when">
                {to === "Now" && <b className="s-job-now" aria-hidden="true" />}
                {from}
                <i aria-hidden="true" />
                {to}
              </span>
              </span>
              <span className="s-job-co">
                {j.company}
                {j.url && <Arrow out />}
              </span>
              <span className="s-job-role">{j.role}</span>
              <span className="s-job-line">{j.line}</span>
            </>
          );
          return (
            <li key={j.company}>
              {j.url ? (
                <a
                  className="s-job"
                  href={j.url}
                  {...ext}
                  data-s-event="Company link click"
                  data-s-event-props={`company=${j.company}`}
                >
                  {inner}
                </a>
              ) : (
                <div className="s-job">{inner}</div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/**
 * A post as a card: it takes its own pastel when pointed at. `lead` makes it the large one.
 * The title is a heading, at `level` (h3 under a section's h2; h2 on the blog's index, under its h1).
 */
export function PostCard({ post, lead, source, level = 3 }: { post: PostLink; lead?: boolean; source?: string; level?: 2 | 3 }) {
  const Title = level === 2 ? "h2" : "h3";
  const style = { "--tint": post.tint.block, "--tint-on": post.tint.on, "--tint-accent": post.tint.accent } as CSSProperties;
  return (
    <a
      className={lead ? "s-post s-post--lead" : "s-post"}
      href={post.href}
      style={style}
      data-s-event="Blog post click"
      data-s-event-props={source ? `post=${post.id};source=${source}` : `post=${post.id}`}
    >
      <span className="s-post-meta">
        <span className="s-post-dot" aria-hidden="true" />
        {post.date} · {post.minutes} min read
      </span>
      <Title className="s-post-title">{post.title}</Title>
      <span className="s-post-desc">{post.description}</span>
      <span className="s-post-go" aria-hidden="true">
        <Arrow />
      </span>
    </a>
  );
}

/** Posts as a grid of cards, the first one large. */
export function PostGrid({ posts, source, level }: { posts: PostLink[]; source?: string; level?: 2 | 3 }) {
  return (
    <ul className="s-posts">
      {posts.map((post, i) => (
        <li key={post.id} className={i === 0 ? "s-posts-lead" : undefined}>
          <PostCard post={post} lead={i === 0} source={source} level={level} />
        </li>
      ))}
    </ul>
  );
}

/** The latest posts on a homepage. */
export function Writing({ posts, all }: { posts: PostLink[]; all: string }) {
  return (
    <section className="s-sec" id="writing" aria-labelledby="s-writing-title">
      <header className="s-head">
        <h2 id="s-writing-title" className="s-title">
          Writing
        </h2>
        <a className="s-pill" href={all} data-s-event="View all posts click">
          All posts <Arrow />
        </a>
      </header>
      <PostGrid posts={posts} />
    </section>
  );
}
