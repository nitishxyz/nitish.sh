import { Blobatar } from "@blobatar/react";
import { AnimatePresence, motion } from "motion/react";
import type { CSSProperties, ReactNode, Ref } from "react";
import { G, type Glyph, Mark } from "./glyphs";

/** A real point value as a length (the CSS defines --px; see built.css). */
export const p = (n: number) => `calc(${n} * var(--px))`;
export const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------------------------------
 * Avatars, as Pager draws them (packages/ui/src/avatar/render.ts + creature.tsx; natively
 * pager-app/src/ui/avatar.rs): a blobatar creature from the subject's seed in one of Pager's
 * thirteen person colours, 1.2× its frame; below 28 pt a disc of the body colour with the initial
 * (an agent: the sparkle); mailboxes a cookie with the initial; an agent's creature has the
 * amber sparkle badge. Bodies, eyes and hues are Pager's own for these seeds (computed with
 * Pager's colour.ts: light theme).
 * ---------------------------------------------------------------------------------------- */

export type Seed =
  | "email:nadia@haddad.co"
  | "email:jordan@corvid.app"
  | "email:tomas.ruiz@quarry.io"
  | "email:wei@zhanglabs.cn"
  | "email:grace@fernhill.edu"
  | "user:usr_demo_lena"
  | "user:usr_demo_priya"
  | "agent:agt_demo_support"
  | "mailbox:support@acme.test"
  | "mailbox:you@acme.test"
  | "mailbox:priya@second.test";

const TONES: Record<Seed, readonly [body: string, eye: string, hue: number]> = {
  "email:nadia@haddad.co": ["#ca67c3", "#140c14", 330],
  "email:jordan@corvid.app": ["#0596c8", "#061117", 231],
  "email:tomas.ruiz@quarry.io": ["#7281f3", "#0d0f18", 275],
  "email:wei@zhanglabs.cn": ["#ca67c3", "#140c14", 330],
  "email:grace@fernhill.edu": ["#009f62", "#08120c", 158],
  "user:usr_demo_lena": ["#dc6b46", "#170c09", 38],
  "user:usr_demo_priya": ["#7281f3", "#0d0f18", 275],
  "agent:agt_demo_support": ["#0596c8", "#061117", 231],
  "mailbox:support@acme.test": ["#ca7821", "#160d07", 61],
  "mailbox:you@acme.test": ["#de6098", "#160c10", 355],
  "mailbox:priya@second.test": ["#dc6b46", "#170c09", 38],
};

/** Blobatar's silhouettes Pager uses (render.ts AUTO_SHAPES; agents always the boxy one). */
const SHAPE_EDGES = [0.22, 0.48, 0.6, 0.7, 0.79, 0.86, 0.915, 0.95, 0.98, 1];
const SHAPE_PIN = [0.11, 0.35, 0.54, 0.65, 0.745, 0.825, 0.8875, 0.9325, 0.965, 0.99];
const AUTO_SHAPES: number[] = Array.from({ length: 200 }, (_, k) => {
  let i = SHAPE_EDGES.findIndex((e) => (k + 0.5) / 200 < e);
  if (i === 6) i = k % 2 === 0 ? 0 : 1;
  return SHAPE_PIN[i] as number;
});
const AGENT_SHAPE = 0.54;

/** Meet's cookie: 9 soft scallops, a lobe at the top (render.ts cookiePath). */
const COOKIE = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 144; i++) {
    const t = (i / 144) * Math.PI * 2;
    const r = 50 * (1 - 0.055 + 0.055 * Math.cos(9 * t));
    pts.push(`${(50 + r * Math.sin(t)).toFixed(2)} ${(50 - r * Math.cos(t)).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
})();

const box = (size: number): CSSProperties => ({ width: p(size), height: p(size) });

/** A person's or agent's creature at `size` pt (28 and up). */
export function Creature({ seed, size, className }: { seed: Seed; size: number; className?: string }) {
  const [body, eye, hue] = TONES[seed];
  const agent = seed.startsWith("agent:");
  const badge = Math.max(12, Math.round(size * 0.4));
  return (
    <span className={className ? `pg-av ${className}` : "pg-av"} style={box(size)}>
      <Blobatar
        name={seed}
        background={false}
        normalize={false}
        hue={hue}
        palette={{ head: body, eye }}
        traits={{ shape: agent ? AGENT_SHAPE : AUTO_SHAPES }}
        animate="hover"
        className="pg-cr"
      />
      {agent && <Sparkle size={badge} />}
    </span>
  );
}

/** The agent's amber sparkle badge at the bottom right (avatar.rs `sparkle`). */
function Sparkle({ size }: { size: number }) {
  const off = -Math.round(size * 0.2);
  const icon = Math.round(size * 0.62);
  return (
    <span className="pg-sparkle" style={{ ...box(size), right: p(off), bottom: p(off) }}>
      <span style={box(icon)}>
        <G g="sparkles" />
      </span>
    </span>
  );
}

/** Below 28 pt: a disc of the body colour with the initial, or an agent's sparkle. */
export function Disc({ seed, size, initial }: { seed: Seed; size: number; initial?: string }) {
  const [body, eye] = TONES[seed];
  const icon = Math.round(size * 0.56);
  return (
    <span
      className="pg-disc"
      style={{ ...box(size), background: body, color: eye, fontSize: p(Math.round(size * 0.46)), lineHeight: p(size * 0.5) }}
    >
      {initial ?? (
        <span style={box(icon)}>
          <G g="sparkles" />
        </span>
      )}
    </span>
  );
}

/** A mailbox: the cookie with its initial. */
export function Cookie({ seed, size, initial }: { seed: Seed; size: number; initial: string }) {
  const [body, eye] = TONES[seed];
  return (
    <span className="pg-cookie" style={{ ...box(size), color: eye, fontSize: p(Math.round(size * 0.42)), lineHeight: p(size * 0.5) }}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path d={COOKIE} fill={body} />
      </svg>
      <b>{initial}</b>
    </span>
  );
}

/* ------------------------------------------------------------------------------------------
 * Sidebar (mail/sidebar.rs, sidebar_rows.rs, sidebar_global.rs, menu/render.rs)
 * ---------------------------------------------------------------------------------------- */

const FOLDERS: [Glyph, string, number?][] = [
  ["inbox", "Inbox"],
  ["clock", "Snoozed"],
  ["send", "Sent"],
  ["checkCheck", "Done"],
  ["alert", "Junk"],
  ["trash", "Trash"],
];

function Folders({ counts }: { counts: Record<string, number> }) {
  return (
    <>
      {FOLDERS.map(([g, label]) => (
        <div key={label} className="pg-side-row pg-folder">
          <G g={g} className="pg-i16" />
          <span className="pg-side-label">{label}</span>
          {counts[label] ? <span className="pg-count">{counts[label]}</span> : null}
        </div>
      ))}
    </>
  );
}

export function Sidebar() {
  return (
    <aside className="pg-side">
      <div className="pg-wordmark">
        <Mark className="pg-mark" />
        <span className="pg-word-pager">pager</span>
        <span className="pg-word-mail">mail</span>
      </div>
      <div className="pg-nav">
        {(
          [
            ["gallery", "All inboxes", 13],
            ["fileText", "Drafts", 1],
            ["at", "Mentions", 1],
          ] as [Glyph, string, number][]
        ).map(([g, label, n]) => (
          <div key={label} className="pg-side-row pg-global">
            <G g={g} className="pg-i16" />
            <span className="pg-side-label">{label}</span>
            <span className="pg-count is-strong">{n}</span>
          </div>
        ))}
        <div className="pg-side-head">Your addresses</div>
        <div className="pg-side-row pg-mailbox">
          <Cookie seed="mailbox:you@acme.test" size={20} initial="P" />
          <span className="pg-side-label">you@acme.test</span>
        </div>
        <Folders counts={{ Inbox: 3, Junk: 1 }} />
        <div className="pg-side-row pg-mailbox">
          <Cookie seed="mailbox:priya@second.test" size={20} initial="P" />
          <span className="pg-side-label">priya@second.test</span>
        </div>
        <Folders counts={{ Inbox: 1 }} />
        <div className="pg-side-head">Shared</div>
        <div className="pg-side-row pg-mailbox is-holds">
          <Cookie seed="mailbox:support@acme.test" size={20} initial="S" />
          <span className="pg-side-label">support@acme.test</span>
        </div>
      </div>
      <div className="pg-account">
        <Creature seed="user:usr_demo_priya" size={28} />
        <span className="pg-account-text">
          <b>you@acme.test</b>
          <span>acme.test</span>
        </span>
        <G g="upDown" className="pg-i15" />
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------------------------------
 * Thread list (mail/list.rs, row.rs, row_parts.rs, assign_view.rs row_indicator)
 * ---------------------------------------------------------------------------------------- */

/** Two versions of one piece of text in the same place, crossfading on `b`. */
export function Swap({ a, b, on, className }: { a: ReactNode; b: ReactNode; on: boolean; className?: string }) {
  return (
    <span className={`pg-swap${on ? " is-b" : ""}${className ? ` ${className}` : ""}`}>
      <span className="pg-swap-a">{a}</span>
      <span className="pg-swap-b">{b}</span>
    </span>
  );
}

interface RowProps {
  seed: Seed;
  sender: ReactNode;
  count?: number;
  subject: string;
  snippet: ReactNode;
  time: ReactNode;
  unread?: boolean;
  selected?: boolean;
  assignee?: ReactNode;
}

function Row({ seed, sender, count, subject, snippet, time, unread, selected, assignee }: RowProps) {
  return (
    <div className="pg-row">
      <div className={`pg-row-in${selected ? " is-selected" : ""}${unread ? " is-unread" : ""}`}>
        <span className="pg-gutter">{unread && <i />}</span>
        <span className="pg-row-av">
          <Creature seed={seed} size={32} />
        </span>
        <div className="pg-row-text">
          <div className="pg-row-line1">
            <span className="pg-row-who">
              <span className="pg-sender">{sender}</span>
              {count ? <span className="pg-row-count">{count}</span> : null}
            </span>
            <span className="pg-time">{time}</span>
          </div>
          <div className="pg-subject">{subject}</div>
          <div className="pg-row-line3">
            <span className="pg-snippet">{snippet}</span>
            {assignee}
          </div>
        </div>
      </div>
    </div>
  );
}

export function List({ sent }: { sent: boolean }) {
  return (
    <section className="pg-list">
      <header className="pg-list-head">
        <b>Inbox</b>
        <span className="pg-list-addr">support@acme.test</span>
        <span className="pg-list-count">5</span>
        <span className="pg-iconbtn">
          <G g="refresh" className="pg-i18" />
        </span>
      </header>
      <Row
        seed="email:jordan@corvid.app"
        sender="Jordan Miles"
        subject="Can't sign in after changing my email"
        snippet="Hi, I changed my email address yesterday and now the sign-in code never arrives. I've checked spam."
        time="33m"
        unread
        assignee={<Disc seed="user:usr_demo_lena" size={16} initial="L" />}
      />
      <Row
        seed="email:nadia@haddad.co"
        selected
        sender={
          <Swap
            on={sent}
            a="Nadia Haddad"
            b={
              <>
                Nadia, Support<span className="pg-row-count">2</span>
              </>
            }
          />
        }
        subject="Refund for duplicate charge"
        snippet={
          <Swap
            on={sent}
            a="I was charged twice for the November invoice (INV-8812). Could you refund one of them?"
            b={
              <>
                <span className="pg-by">Agent:&nbsp;</span>Hi Nadia, Thanks for flagging this. I've refunded the second charge;
                you'll see it on your card in 5 to 10 business days.
              </>
            }
          />
        }
        time={<Swap on={sent} a="5:17 PM" b="5:44 PM" className="pg-swap-right" />}
        assignee={<Disc seed="agent:agt_demo_support" size={16} />}
      />
      <Row
        seed="email:tomas.ruiz@quarry.io"
        sender="Tomás Ruiz"
        subject="Feature request: shared drafts"
        snippet="Our team writes replies together. Any chance drafts could be shared with the whole mailbox before sending?"
        time="3:02 PM"
        unread
      />
      <Row
        seed="email:wei@zhanglabs.cn"
        sender="Wei, Support"
        count={3}
        subject="Webhook retries are firing twice"
        snippet="Great, thank you. Still seeing duplicates on the EU endpoint."
        time="7:52 AM"
        unread
      />
      <Row
        seed="email:grace@fernhill.edu"
        sender="Grace Liu"
        subject="Education pricing"
        snippet="Hi there, Do you offer pricing for universities? We'd have about 300 seats across two campuses."
        time="Sat"
      />
    </section>
  );
}

/* ------------------------------------------------------------------------------------------
 * Reading pane (mail/reader.rs, message_card.rs, comment_card.rs, timeline_items.rs,
 * approval_card.rs, dock.rs, dock_side.rs)
 * ---------------------------------------------------------------------------------------- */

const TOOLBAR: Glyph[] = ["checkCheck", "mail", "reply", "replyAll", "forward"];

export function Toolbar({ sent }: { sent: boolean }) {
  return (
    <div className="pg-toolbar">
      <span className="pg-iconbtn">
        <G g="x" className="pg-i18" />
      </span>
      <span className="pg-toolbar-gap" />
      {TOOLBAR.map((g) => (
        <span key={g} className="pg-iconbtn">
          <G g={g} className="pg-i18" />
        </span>
      ))}
      <span className="pg-assignee">
        <Disc seed="agent:agt_demo_support" size={20} />
        Assigned to Support agent
      </span>
      <span className="pg-iconbtn">
        <G g="userPlus" className="pg-i18" />
      </span>
      <Swap on={sent} a="1 message" b="2 messages" className="pg-toolbar-count" />
    </div>
  );
}

export function ThreadHead() {
  return (
    <div className="pg-thread-head">
      <h3 className="pg-title">Refund for duplicate charge</h3>
      <div className="pg-people">
        <span className="pg-place">Support</span>
        <span className="pg-divider" />
        <span className="pg-person">
          <Disc seed="email:nadia@haddad.co" size={20} initial="N" />
          Nadia Haddad
        </span>
      </div>
    </div>
  );
}

interface CardProps {
  seed: Seed;
  name: string;
  address: string;
  time: string;
  to: string;
  children: ReactNode;
}

export function MessageCard({ seed, name, address, time, to, children }: CardProps) {
  return (
    <article className="pg-card">
      <div className="pg-card-head">
        <Creature seed={seed} size={36} />
        <div className="pg-card-who">
          <div className="pg-card-line">
            <b>{name}</b>
            <span className="pg-card-addr">{address}</span>
            <span className="pg-card-time">{time}</span>
          </div>
          <div className="pg-to">
            {to}
            <span className="pg-caret"> ▾</span>
          </div>
        </div>
      </div>
      <div className="pg-body">{children}</div>
    </article>
  );
}

export function Comment() {
  return (
    <div className="pg-comment">
      <div className="pg-comment-in">
        <Creature seed="user:usr_demo_lena" size={28} />
        <div className="pg-comment-col">
          <div className="pg-comment-head">
            <b>Lena Brandt</b>
            <span className="pg-comment-kind">
              <G g="lock" className="pg-i10" />
              Comment
            </span>
            <span className="pg-comment-time">5:42 PM</span>
          </div>
          <p className="pg-comment-text">
            Both charges are in Stripe. <mark>@Priya Raman</mark> OK to refund the second one and reply?
          </p>
        </div>
      </div>
    </div>
  );
}

/** An agent's run in the timeline (timeline_items.rs `run`, collab/lines.rs words). */
export function RunLine({ done }: { done: boolean }) {
  return (
    <div className="pg-run">
      <span className="pg-run-av">
        <Creature seed="agent:agt_demo_support" size={28} />
      </span>
      <div className="pg-run-col">
        <div className="pg-run-line">
          <b>Support agent</b>
          <motion.span
            key={done ? "ran" : "working"}
            className="pg-run-verb"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            {done ? "ran" : "is working on this"}
          </motion.span>
          <motion.span
            key={done ? "completed" : "running"}
            className={done ? "pg-badge is-success" : "pg-badge is-brand"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            {done ? "Completed" : "Running"}
          </motion.span>
          <span className="pg-run-time">5:43 PM</span>
        </div>
        <AnimatePresence initial={false}>
          {!done && (
            <motion.div
              key="progress"
              className="pg-run-progress"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              Working on it
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export const REPLY =
  "Hi Nadia,\n\nThanks for flagging this. I've refunded the second charge; you'll see it on your card in 5 to 10 business days.\n\nSupport at Acme";

/** A run waiting for a person (approval_card.rs): the hand, who wants to do what, how sure, when;
 *  what it would send, on `sunken`; Reject and Approve. */
export function ApprovalCard({
  typed,
  hover,
  busy,
  approveRef,
}: {
  typed: string;
  hover: boolean;
  busy: boolean;
  approveRef: Ref<HTMLSpanElement>;
}) {
  return (
    <div className="pg-approval">
      <div className="pg-approval-head">
        <G g="hand" className="pg-i18 pg-brand" />
        <span className="pg-approval-title">
          Support agent wants to <code>reply</code>
        </span>
        <span className="pg-pill">82% sure</span>
        <span className="pg-approval-time">5:43 PM</span>
      </div>
      <div className="pg-preview">
        <span className="pg-preview-full">{REPLY}</span>
        <span className="pg-preview-typed">{typed}</span>
      </div>
      <div className="pg-actions">
        <span className={`pg-button is-secondary${busy ? " is-dim" : ""}`}>
          <G g="x" className="pg-i16" />
          Reject
        </span>
        <span ref={approveRef} className={`pg-button is-success${hover ? " is-hover" : ""}${busy ? " is-dim" : ""}`}>
          <G g={busy ? "spinner" : "check"} className="pg-i16" />
          Approve
        </span>
      </div>
    </div>
  );
}

export function Dock() {
  return (
    <div className="pg-dock">
      <div className="pg-dock-in">
        <div className="pg-dock-line">
          <Cookie seed="mailbox:support@acme.test" size={32} initial="S" />
          <span>Reply to Nadia…</span>
        </div>
        <div className="pg-dock-side">
          <span className="pg-dock-replyall">Reply all</span>
          <span className="pg-dock-round">
            <G g="forward" className="pg-i18" />
          </span>
          <span className="pg-dock-round is-comment">
            <G g="message" className="pg-i18" />
          </span>
        </div>
      </div>
    </div>
  );
}

/** The toast over the list pane (toast_view.rs): "Approved". */
export function Toast() {
  return (
    <div className="pg-toast">
      <G g="check" className="pg-i16 pg-success" />
      <b>Approved</b>
      <span className="pg-iconbtn is-28">
        <G g="x" className="pg-i18" />
      </span>
    </div>
  );
}
