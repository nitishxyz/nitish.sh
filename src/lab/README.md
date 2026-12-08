# The site's homepage and blog (src/lab)

Nitish wants a new homepage that shows his projects well: clean, playful, in motion, in the
spirit of the Pager Meet landing page (`/Users/bat/dev/nitishxyz/meet/site`). No screenshots,
no mascot illustrations. He kept both directions as two views of one page:

| Page | What |
|---|---|
| `/` | The homepage, in two views switched in place by the icons at the bottom right: **panels** (`panels/`, the default) and **grid** (`grid/`). `Home.tsx` holds the choice and remembers it. |
| `/blog`, `/blog/<id>/` | The blog (`blog/`, `sections/`). |
| `/lab/minis` | Every miniature at 300, 520 and 900 px wide (not indexed). |
| `/lab/frame?src=/&w=390&h=844` | Any page in a frame of a given width. |

The previous homepage and the dark blog are kept, unbuilt, in `legacy/`.

## Search and sharing

- `LabLayout.astro` sets the head through `components/BaseHead.astro`: canonical URL, robots,
  OG and Twitter tags. Pages under `/lab` (development only) are `noindex`.
- Structured data is in `seo.ts` (homepage: WebSite, ProfilePage with the Person, the projects;
  blog: Blog, BlogPosting, breadcrumbs).
- Every page's Open Graph image (1200 × 630) is drawn at build time by `og/render.mjs`: the
  homepage, the blog's index, and a post in its own colour (`ogCard` in the head tells it which).

## The one idea

**Each project is shown as a live miniature of itself:** a small scene drawn in HTML, CSS and
SVG, showing the product doing its one thing, on a loop, in the product's own colours. Both
directions use the same eight miniatures (`src/lab/minis/`), the same data
(`src/lab/projects.ts`) and the same tokens (`src/lab/tokens.css`). They differ in layout only.

People are drawn as blobatars (`src/lab/Face.tsx`), the avatar library Meet uses. `"Nitish"` is
the site's own face.

## Parts and who owns them

| Path | What | Owner |
|---|---|---|
| `tokens.css`, `projects.ts`, `Face.tsx`, `LabLayout.astro`, `posts.ts`, `MiniSheet.tsx` | Shared foundation | lead: do not edit, ask |
| `minis/Mini.tsx`, `minis/mini.css`, `minis/hooks.ts`, `minis/types.ts` | The miniature frame and its hooks | lead: do not edit, ask |
| `minis/<Name>Mini.tsx` + `minis/<id>.css` | One miniature | its author |
| `grid/` | Direction A | its author |
| `panels/` | Direction B | its author |

Several people are working in this folder at the same time. Edit only your own files. If you
need something changed in a shared file, say so in your report instead of changing it. If a
page shows an error from a file that is not yours, someone is mid-edit: wait and reload.

## Rules for a miniature

**Show the product's own real material. Never redraw a product's interface by hand.** Nitish
rejected every hand-drawn imitation (cramped, oversized text, "looks horrible"). What each
miniature is made of:

| Project | Material | File |
|---|---|---|
| Silo | The app rebuilt in HTML at its true proportions (every size is a real px value × `--px`, measured from his screenshots) | `silo/SiloBuilt.tsx` |
| Riven | The app's screens (its landing page's and deck's), in three phones | `RivenMini.tsx` |
| Pager Meet | The scene from Meet's own landing page, ported | `MeetMini.tsx` |
| Pulse | Reflect's real anatomical point cloud and shaders, in three.js | `PulseMini.tsx`, `pulse-cloud.ts` |
| otto | The session card from ottocode.io's hero, ported | `OttoMini.tsx` |
| Bunk | bunk.host's hero figure, running from its own code | `BunkMini.tsx`, `bunk/` |
| Pager | The Mac app rebuilt in code at true proportions (an agent's reply typed out, approved, sent), with the iPhone app's own screens beside it | `pager/PagerBuilt.tsx` |
| Tides | The iOS build's screens, in three phones | `TidesMini.tsx` |

- Screens are built by `node scripts/lab-assets.mjs` into `src/lab/assets/` (WebP; sources and
  crops are listed there). `Reel.tsx` has the phone and the window that show them.
- Export `function <Name>Mini({ playing }: MiniProps)`. It is drawn inside `<Mini id>`, a
  transparent 7:5 frame (56 × 40 em) where **1em = 1/56 of the frame's width**. Size in em.
- It sits on its project's colour block, which the layout paints. Leave air around the scene.
- Prefix CSS selectors with `.mini-<id>` (or a shared prefix such as `.reel-`, `.phones`).
- Drive steps with `useTimeline(beats, playing, rest)`. `rest` is the step shown before
  JavaScript runs and when paused: it must be a good still.
- Obey `playing`: nothing advances while it is false. CSS animations are paused by the frame.
- It is decorative (`aria-hidden` on the frame): no focusable elements, no links.
- Check with `node scripts/lab-shot.mjs <url> <out.png> --selector "#riven .mini >> nth=2"`.

## Rules for a layout

- One React component (`GridHome` / `PanelsHome`, hydrated with `client:load`) that takes
  `posts: PostLink[]`. It is prerendered: the HTML without JavaScript must show everything
  (no content that only appears after an effect runs; reveal animations need a no-JS fallback).
- Content, all from `projects.ts`: the eight flagships (in that order, or a better one if you
  can say why), the three small projects, jobs, the posts, contact. Do not invent facts about
  Nitish or the projects. Keep the words few.
- Two things in the data to handle: a flagship may have **no `url`** (Pager and Tides are not
  public yet: show `status`, no link button), and a block is **not always pastel** (Tides' is
  night, `#1d2245`, with light text): always set text from `color.on`, and anything of yours
  that sits over a block (nav, rail, borders, chips) must work on a dark one too.
- `<Mini id="silo" />` draws a miniature; `play={false}` holds it still.
- Colours from `tokens.css` variables and `projects.ts` only. Type: Allo, `--w-*` weights,
  `--rond-display` on display type. Plain CSS in your folder, selectors scoped under your root
  class. Tailwind's preflight is loaded globally; do not use utility classes.
- Works from 360 px to 1600 px wide. Reduced motion: no scroll-linked or looping motion, the
  page reads the same.
- Keep the analytics attributes the current homepage has on links (`data-s-event`,
  `data-s-event-props`; see `src/pages/index.astro`).
- A real document: one `h1`, headings in order, links are links, buttons are buttons, visible
  focus, text contrast at least 4.5:1.

## Checking

The dev server is already running at `http://localhost:4399` (do not start another, do not
stop it, do not run `astro build`, do not install packages, do not commit).

```sh
bunx tsc --noEmit -p tsconfig.json 2>&1 | grep '^src/lab'   # must print nothing for your files
```

Look at your work in a browser at several widths and with the console open, and look at it
moving: take several screenshots a second or two apart and check each frame is a good picture.
