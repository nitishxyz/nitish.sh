// Draws every page's Open Graph image (1200 × 630) at build time, through astro-opengraph-images
// (satori: flexbox only, every element with more than one child needs display:flex).
// Three cards, in the site's own look: the homepage, the blog's index, a post in its own colour.
// A page says which it is with <meta name="og-card"> (BaseHead's `ogCard`); pages that say
// nothing are told apart by their path.
import * as fs from "node:fs";
import { blobatar } from "blobatar";
import React from "react";

const h = React.createElement;
const font = (file) => fs.readFileSync(new URL(`./fonts/${file}`, import.meta.url));

/** Allo's static cuts (the site's variable font is not something satori can read). OFL: og/fonts/OFL.txt */
export const ogFonts = [
  { name: "Allo", weight: 500, style: "normal", data: font("Allo-Medium.otf") },
  { name: "Allo", weight: 600, style: "normal", data: font("Allo-SemiBold.otf") },
  { name: "Allo", weight: 800, style: "normal", data: font("Allo-ExtraBold.otf") },
];

const PAPER = "#faf7f2";
const INK = "#1b1815";
const MUTED = "#6b645b";
const DEFAULT_TINT = { block: "#e3e6ff", on: "#161a4a", accent: "#5b6cff" };

/** The projects, as the homepage's pills: name, block, text, accent (src/lab/projects.ts). */
const PROJECTS = [
  ["Silo", "#e3e6ff", "#161a4a", "#5b6cff"],
  ["Riven", "#dce9fe", "#0e2452", "#4285f4"],
  ["Pager Meet", "#fcefd2", "#4a2f00", "#f2ae1c"],
  ["Pulse", "#ddf5e4", "#0b3d22", "#1e9e5a"],
  ["otto", "#fde2dc", "#4d1410", "#c9403a"],
  ["Bunk", "#ecebe5", "#202329", "#0d0f12"],
  ["Pager", "#fde3ee", "#5a1436", "#c2478f"],
  ["Tides", "#1d2245", "#dee3ff", "#aeb9ff"],
];

const FACE = `data:image/svg+xml;base64,${Buffer.from(blobatar("Nitish", { animate: "never" })).toString("base64")}`;

const clean = (text = "") => text.replace(/→/g, " to ").replace(/←/g, " from ").replace(/\s+/g, " ").trim();
function clamp(text, max) {
  const t = clean(text);
  if (t.length <= max) return t;
  return `${t.slice(0, t.lastIndexOf(" ", max - 1)).replace(/[\s,.;:-]+$/, "")}…`;
}

function cardOf(document, pathname) {
  const raw = document?.querySelector('meta[name="og-card"]')?.getAttribute("content");
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      // fall through to the path
    }
  }
  const path = `/${pathname.replace(/^\/|\/$/g, "")}`;
  if (path === "/" || path === "/panels") return { kind: "home" };
  if (/^(\/lab)?\/blog$/.test(path)) return { kind: "blog" };
  if (/^(\/lab)?\/blog\//.test(path)) return { kind: "post" };
  return { kind: "page" };
}

/** The face and "nitish.sh", top left on every card. */
function brand(color, soft) {
  return h(
    "div",
    { style: { display: "flex", alignItems: "center" } },
    h("img", { src: FACE, width: 60, height: 60 }),
    h(
      "div",
      { style: { display: "flex", marginLeft: 14, fontSize: 34, fontWeight: 600, letterSpacing: "-0.02em", color } },
      "nitish",
      h("span", { style: { color: soft } }, ".sh"),
    ),
  );
}

const frame = (background, children) =>
  h("div", { style: { width: "100%", height: "100%", display: "flex", fontFamily: "Allo", background } }, children);

function home() {
  return frame(
    PAPER,
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", padding: "56px 64px 52px", color: INK } },
      brand(INK, MUTED),
      h(
        "div",
        { style: { display: "flex", flexDirection: "column" } },
        h("div", { style: { fontSize: 132, fontWeight: 800, letterSpacing: "-0.055em", lineHeight: 1 } }, "Hi, I’m Nitish."),
        h(
          "div",
          { style: { marginTop: 22, fontSize: 38, fontWeight: 500, color: MUTED, letterSpacing: "-0.01em" } },
          "Senior software engineer, mobile and full-stack.",
        ),
      ),
      h(
        "div",
        { style: { display: "flex", flexWrap: "wrap", marginRight: -10, marginBottom: -10 } },
        PROJECTS.map(([name, block, on, accent]) =>
          h(
            "div",
            {
              key: name,
              style: {
                display: "flex",
                alignItems: "center",
                marginRight: 10,
                marginBottom: 10,
                padding: "10px 19px 10px 15px",
                borderRadius: 999,
                background: block,
                color: on,
                fontSize: 24,
                fontWeight: 600,
              },
            },
            h("div", { style: { width: 12, height: 12, borderRadius: 12, background: accent, marginRight: 9 } }),
            name,
          ),
        ),
      ),
    ),
  );
}

function blog(description) {
  return frame(
    PAPER,
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", padding: "56px 64px 60px", color: INK } },
      brand(INK, MUTED),
      h(
        "div",
        { style: { display: "flex", flexDirection: "column" } },
        h("div", { style: { fontSize: 190, fontWeight: 800, letterSpacing: "-0.055em", lineHeight: 0.95 } }, "Writing"),
        h(
          "div",
          { style: { marginTop: 26, maxWidth: 900, fontSize: 36, fontWeight: 500, lineHeight: 1.3, color: MUTED } },
          clamp(description, 110),
        ),
      ),
    ),
  );
}

/** A post, or any other page: the title on a block of colour. */
function titled(title, card, label) {
  const tint = card.tint ?? DEFAULT_TINT;
  const text = clamp(title, 96);
  const size = text.length > 70 ? 62 : text.length > 44 ? 72 : 86;
  const soft = `${tint.on}b3`;
  return frame(
    PAPER,
    h(
      "div",
      { style: { display: "flex", width: "100%", padding: 28 } },
      h(
        "div",
        {
          style: {
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            padding: "44px 52px 46px",
            borderRadius: 44,
            background: tint.block,
            color: tint.on,
          },
        },
        h(
          "div",
          { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
          brand(tint.on, soft),
          label &&
            h(
              "div",
              { style: { display: "flex", alignItems: "center", padding: "9px 20px 9px 16px", borderRadius: 999, background: `${tint.on}1a`, fontSize: 25, fontWeight: 600 } },
              h("div", { style: { width: 12, height: 12, borderRadius: 12, background: tint.accent, marginRight: 10 } }),
              label,
            ),
        ),
        h(
          "div",
          { style: { display: "flex", flexDirection: "column" } },
          h("div", { style: { fontSize: size, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.04, textWrap: "balance" } }, text),
          card.meta && h("div", { style: { marginTop: 24, fontSize: 28, fontWeight: 600, color: soft } }, card.meta),
        ),
      ),
    ),
  );
}

export async function renderOpenGraphImage({ title, description, pathname, document }) {
  const card = cardOf(document, pathname);
  if (card.kind === "home") return home();
  if (card.kind === "blog") return blog(description ?? "");
  // <title> may carry the site's name after a bar; the card has the brand already.
  const bare = clean(title).replace(/\s+\|\s+Nitish Sharma$/, "");
  return titled(bare, card, card.kind === "post" ? "Writing" : null);
}
