# What the real products look like

Reference only: nothing here is imported or shipped. **Look at these before drawing a
miniature.** A miniature is the real interface, simplified: the same chrome, shapes, colours
and proportions, with fewer things in it. It is not a generic "dev tool window" with labels.

How to simplify without losing the product:

- Keep the product's own chrome exactly (window shape, tab strip, bars, buttons, radii,
  colours). That is what makes it recognisable.
- Cut content, not chrome: three lines of a transcript instead of twenty, one card instead of five.
- Never label a part with what it is ("Terminal", "Browser", "Agent" as headings). The real
  app does not; a terminal looks like a terminal.
- Text that does not need reading becomes short real-looking text or grey bars, not lorem.
- Use the real fonts' roles: UI text in the page font, code and terminals in `var(--mono)`.

## Silo

`silo-agent-tab.png`, `silo-agent-browser-split.png` (Nitish's own screenshots, 6 Dec 2026).
More in `/Users/bat/dev/nitishxyz/term/docs/ref/` (`current-app.jpg` is a terminal pane,
`layout-comfortable.jpg`, `app-round2.jpg`).

What to copy:

- **Window:** large corner radius (about 22 px on a 1568 px wide window), near-black cool grey
  `#161719`, a hairline lighter edge, no title text. Traffic lights top left.
- **Tab strip**, one row, right after the traffic lights: first the **host tab** (a laptop
  glyph, the session name in white, "This Mac" in grey); then tabs as text with a small icon
  each (a four-point sparkle for an agent, a terminal glyph for a shell, the page's favicon for
  a browser). The **active tab is a pill** (`#212225`, fully rounded); inactive tabs are just
  grey text. Far right: a layers glyph with a count, a gear, a plus.
- **A pane header**, one slim row under the strip: the kind's small icon, the pane's title, a
  chevron, a folder glyph and folder name in grey; at the right a row of six tiny grey icons
  ending in a close cross. A browser pane's header is instead: back, forward, reload, a lock,
  the address.
- **Split panes** sit edge to edge with a one-pixel divider. They are not rounded cards with
  gaps. The window and strip take the colour of the focused pane's content (with a dark web
  page focused, the strip is that page's `#0d0e11`).
- **The agent pane** (this is otto, see below): plain text on the window background, no chat
  bubbles for the agent; the user's message is a rounded bubble (`#1d1e20`) at the right.
  Collapsed work reads "Worked for 16s · ran 3 commands ›" in grey. A "files changed" card
  (`#202123`, hairline border): "9 files changed +104 −7" with green and red counts and a blue
  "Review ›". A **Sub-agents** panel: a header row and rows "BUILD  Silo and otto miniatures
  … Running" in mono with a spinner. The **composer**: a large rounded field (`#1f2023`,
  radius about 28 px) with a round light send button (`#d6d8dc`, a dark up arrow). Under it a
  status line in mono grey: "BUILD ⌃" left, "A\ / claude-… (Team)" centre, "185k" and small
  icons right.
- **Colours:** background `#161719`, raised `#202123`–`#222325`, text `#d6d8dc`, muted
  `#7e7f82`, selection `#3f627e`, links a soft blue, added `+` green, removed `−` red.

## otto

otto is the agent in Silo's agent pane, so `silo-agent-tab.png` and the left half of
`silo-agent-browser-split.png` are otto's interface: the transcript, the "Worked for …"
rows, the tool rows ("Ran sed -n …  1.9s ›", "Thought for 2s ›", "Wrote docs/outside-agents.md
+195 ›", "Delegating Outside agents backend  build"), the Todos bar ("Build the outside-agent
connection  1/9 done"), the composer and the status line. Draw that, not a generic terminal.

Its own site (https://ottocode.io, open it) has a drawn session too:
`/Users/bat/dev/nitishxyz/otto/apps/landing/src/react-pages/home/AgentMockup.tsx` (tool rows:
search, apply_patch, terminal, git_status) and `SurfacePanels.tsx` (the surfaces). The
wordmark is `/Users/bat/dev/nitishxyz/otto/assets/brand/otto-wordmark.svg`; the in-product
mark is the ship's wheel (`shipwheel-mark.svg`).

## Riven

App screens: `/Users/bat/dev/slashforge/riven-cash/apps/landing/public/images/app/`
(`home.jpg`, `received.jpg`, `cash.jpg`, `invoice-paid.jpg`, `portfolio.jpg`). The site:
https://riven.cash.

What to copy from `home.jpg`: a light phone, "Total Balance" small and centred over a very
large amount with the cents in grey ("$4,957.06"); a 2 × 2 grid of rounded cards (Cash with a
blue dollar tile, Portfolio with a violet tile, Agent Wallets "3 wallets" with a robot tile,
and one black card "Last Transaction · Swap"); a transaction list under a day heading (round
avatar with a small green tick badge, name, "Received USD Coin", the amount in green at the
right, "+1 USDC"); a floating pill tab bar and a round black plus button.

## Pager Meet

`/Users/bat/dev/nitishxyz/meet/site/.shots/` (`landing-desktop-light-full.png` for the drawn
scenes, `configured-landing-desktop-light.png` for the real app: the call window and the
iPhone's people list).

## Pulse

App screens: `/Users/bat/dev/whoop/site/public/app/` (`today-light.png`, `recovery-light.png`,
`sleep-light.png`, `health-light.png`, `workout-light.png`, and `-dark`). The site:
https://pulse.nitish.sh (open it; "Your health, open at every layer."), and Reflect's drawn
figures in `/Users/bat/dev/whoop/site/src/figures/Reflect.tsx`.

What to copy from `today-light.png`: warm paper, rounded tinted cards in the metric's own hue
(recovery green with a wobbly ring around a big number, strain blue, sleep violet, HRV teal,
resting HR red, each a label with a small icon, a big number with a small unit, a sparkline),
a pill tab bar. The mark is a ring of green, violet and blue arcs.

## Bunk

The site: https://bunk.host (open it; the hero's bunk figure is the thing to learn from), and
the figures' source in `/Users/bat/dev/slashforge/bunk-site/src/figures/` with
`src/figures.css`, `src/iso.css`. `design/ci-reference.png` and `social/x-sheet.png` in that
repo show the drawing style. The mark: `brand/mark.svg`.

## Pager

`pager-mail-inbox-light.png` (Nitish's screenshot of the mail client, 6 Dec 2026).

What to copy: three columns on white. **Sidebar** (very pale grey-lilac, about 18% of the
width): a black fully rounded "Compose" button with a pencil-square glyph and a small collapse
chevron beside it; "All inboxes" (blue count at the right) and "Mentions"; then the mailbox
"you@acme.test" with a small round letter avatar, and under it Inbox (the selected row: a
rounded grey highlight, bold, blue count), Assigned to me, Snoozed, Sent, Done, Junk, Trash,
each with a thin line icon; a small grey "Shared" heading and "Catch-all" with a green letter
avatar; at the bottom the account row (avatar, address, domain). **List** (about 31%): "Inbox"
in bold with the address and "· 9 unread" under it, a "Filter" pill and a search glyph at the
right; rows of three lines with no dividers: senders ("Lena, me", bold when unread, with a blue
dot in the left gutter and a thread count in grey), the time at the right (blue and bold when
unread: "12m"), the subject in bold, one line of preview in grey ending in an ellipsis.
**Reading pane** (the rest): empty, with a small open-envelope glyph, "Pick a thread to read"
and key hints (J K move, ⌘K jump, ? shortcuts). Ink is near-black, the only colour is the blue
of unread marks and counts, hairline column dividers, generous line height.

The thread view, the agent's draft and the approve control are not in the screenshot: take
those from the components:
`/Users/bat/dev/nitishxyz/pager/apps/mail/src/components/` (`shell`, `list`, `thread`,
`drafts`, `agents`) and the kit's tokens in `/Users/bat/dev/nitishxyz/pager/packages/ui/src/styles.css`
(monochrome surfaces, near-black primary, blue `#4285f4` as the single accent).

## Tides

The current build: `/Users/bat/dev/slashforge/astro/apps/ios/shots/loop/`
(`today-morning.png`, `dark-today.png`, `today-checked.png`, `dark-sky.png`, `eat-light.png`).

What to copy from `today-morning.png`: the top of the screen is a night sky over a calm sea
(deep blue, a few stars, a horizon glow), with the date in small caps, "Waning crescent Moon,
11% lit", a "Listen" pill, and a large shaded moon at the right; the day's word very large in
white ("Good") over a few lines saying why and "Why good ›". Below, on paper, "Three small
things": one white card with three rows (a small tinted icon tile, the label in the hue's
colour in small caps: EAT green, MOVE amber, REST violet; a line such as "Black lentils at
lunch"; a round check at the right, filled when done). A floating pill tab bar: Today, Sky,
Ask, You.
