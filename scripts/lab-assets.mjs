// Builds the lab miniatures' media from the products' own repos and screenshots:
//   node scripts/lab-assets.mjs
// Real app screens (never redrawn), resized to what a miniature needs and written as WebP into
// src/lab/assets/<project>/. Sources live outside this repo; the outputs are committed.
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import sharp from "sharp";

const DEV = "/Users/bat/dev";
const RIVEN = `${DEV}/slashforge/riven-cash/apps/landing/public/images`;
const TIDES = `${DEV}/slashforge/astro/apps/ios/shots/loop`;
const PAGER = "/Users/bat/Desktop/pager-screenshots";
const REF = "src/lab/ref";
const OUT = "src/lab/assets";

const PHONE_W = 720;
const DESK_W = 1680;

/** [output, source, { width, crop: {left, top, width, height} }] */
const jobs = [
  // Riven: the screens its own landing page uses, and two agent-wallet screens from its deck.
  ["riven/home", `${RIVEN}/app/home.jpg`, { width: PHONE_W }],
  ["riven/invoice-paid", `${RIVEN}/app/invoice-paid.jpg`, { width: PHONE_W }],
  ["riven/received", `${RIVEN}/app/received.jpg`, { width: PHONE_W }],
  ["riven/cash", `${RIVEN}/app/cash.jpg`, { width: PHONE_W }],
  ["riven/portfolio", `${RIVEN}/app/portfolio.jpg`, { width: PHONE_W }],
  ["riven/agent-wallets", `${RIVEN}/deck/agent-wallets.png`, { width: PHONE_W }],
  ["riven/agent-detail", `${RIVEN}/deck/agent-detail.png`, { width: PHONE_W }],
  ["riven/agent-payment", `${RIVEN}/deck/agent-payment.png`, { width: PHONE_W }],

  // Tides: the current iOS build.
  ...[
    "dark-today", "dark-why", "dark-eat", "dark-move-idle", "dark-move-running", "dark-rest-plain", "dark-sky",
    "dark-evening-settled", "today-morning", "today-checked", "hero-whystate-light", "eat-light", "move-running-1",
    "breath-3", "evening-tap-2", "evening-settled-light",
  ].map((n) => [`tides/${n}`, `${TIDES}/${n}.png`, { width: PHONE_W }]),

  // Pager: the mail client and admin, captured at 2880 × 1800.
  ...[
    "mail-inbox-light", "mail-thread-light", "mail-reply-light", "mail-spotlight-light", "admin-new-agent-light",
    "mail-inbox-dark", "mail-thread-dark", "mail-reply-dark",
  ].map((n) => [`pager/${n}`, `${PAGER}/${n}.png`, { width: DESK_W }]),

  // Silo: Nitish's two screenshots (6 Dec 2026), cropped to the window.
  ["silo/agent-tab", `${REF}/silo-agent-tab.png`, { width: DESK_W, crop: { left: 112, top: 76, width: 2088, height: 1408 } }],
  ["silo/agent-browser-split", `${REF}/silo-agent-browser-split.png`, { width: DESK_W, crop: { left: 0, top: 66, width: 3024, height: 1898 } }],
];

for (const [name, src, { width, crop }] of jobs) {
  const out = `${OUT}/${name}.webp`;
  await mkdir(dirname(out), { recursive: true });
  let img = sharp(src);
  if (crop) img = img.extract(crop);
  const info = await img.resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toFile(out);
  console.log(`${out}  ${info.width}×${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
}
