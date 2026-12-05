// A screenshot of a page (or one element), for looking at the lab pages at a real size:
//   node scripts/lab-shot.mjs <url> <out.png> [--w 1440] [--h 900] [--dpr 2] [--wait 2500]
//        [--selector "css"] [--scroll "css"] [--y 1200] [--css "rules"] [--full] [--reduced]
// Uses the Chrome installed on this Mac through playwright-core borrowed from ../meet/site.
import { createRequire } from "node:module";
const require = createRequire("/Users/bat/dev/nitishxyz/meet/site/");
const { chromium } = require("playwright-core");

const [url, out, ...rest] = process.argv.slice(2);
const opt = {};
for (let i = 0; i < rest.length; i++) {
  const k = rest[i].replace(/^--/, "");
  if (k === "full" || k === "reduced") opt[k] = true;
  else opt[k] = rest[++i];
}
const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({
  viewport: { width: Number(opt.w ?? 1440), height: Number(opt.h ?? 900) },
  deviceScaleFactor: Number(opt.dpr ?? 2),
  reducedMotion: opt.reduced ? "reduce" : "no-preference",
});
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(url, { waitUntil: "load" });
if (opt.css) await page.addStyleTag({ content: opt.css });
if (opt.scroll) await page.locator(opt.scroll).first().scrollIntoViewIfNeeded();
if (opt.y) await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Number(opt.y));
await page.waitForTimeout(Number(opt.wait ?? 2500));
if (opt.selector) await page.locator(opt.selector).first().screenshot({ path: out });
else await page.screenshot({ path: out, fullPage: Boolean(opt.full) });
if (errors.length) console.log("console errors:\n" + [...new Set(errors)].slice(0, 8).join("\n"));
await browser.close();
