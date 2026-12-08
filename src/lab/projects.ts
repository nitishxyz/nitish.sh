import mirageLogo from "./assets/companies/mirage.webp?url";
import ngraveLogo from "./assets/companies/ngrave.webp?url";
import shapemanLogo from "./assets/companies/shapeman.webp?url";
import sontseLogo from "./assets/companies/sontse.webp?url";
import supthoLogo from "./assets/companies/suptho.webp?url";

/**
 * What the lab homepages show. One list for both layouts, so they differ in layout only.
 * Colours are each project's own (taken from its repo's brand files and tokens).
 */

export type FlagshipId = "silo" | "riven" | "meet" | "pulse" | "otto" | "bunk" | "pager" | "tides";

export interface Flagship {
  id: FlagshipId;
  name: string;
  /** Completes the hero's "I build …": a kind of thing one builds, two words at most ("calling apps", not "video calls"). */
  builds: string;
  /** One line, as the project describes itself. */
  line: string;
  /** Two or three short facts for a detail view. */
  points: string[];
  /** What I did, in a few words. TODO(nitish): `role` and `status` are draft wording, check each. */
  role: string;
  /** Where to see it. Absent while there is nothing public to link to (show `status` instead). */
  url?: string;
  /** The link's text: the host, or the repo's path. Present whenever `url` is. */
  urlLabel?: string;
  repo?: string;
  tech: string[];
  status: string;
  award?: { label: string; url: string };
  color: {
    /** The colour block the miniature sits on. Usually a pastel; Tides' is night. Always pair it with `on`. */
    block: string;
    /** Text on the block. */
    on: string;
    /** The brand's saturated colour: pills, the rotating word, small accents. */
    accent: string;
    /** Text on the accent. */
    onAccent: string;
  };
}

export const flagships: Flagship[] = [
  {
    id: "pager",
    name: "Pager",
    builds: "team inboxes",
    line: "Team email on your own domains with AI teammates: addresses for people and agents, shared inboxes, approvals. It runs in your own Cloudflare account.",
    points: [
      "People and agents share mailboxes, get assigned threads and @mention each other.",
      "Agents draft replies; a person approves what gets sent.",
      "Mail on the web, a native Mac app and an iPhone app.",
    ],
    role: "Designed and built it",
    url: "https://pager.chat",
    urlLabel: "pager.chat",
    tech: ["TypeScript", "Cloudflare Workers", "Postgres", "Rust", "Swift"],
    status: "On the web, Mac and iPhone",
    // The middle of Pager's mark (amber #FFC53D to coral #FF8A65): Meet, beside it, has the amber.
    color: { block: "#ffe7d6", on: "#5a2608", accent: "#ff9a4d", onAccent: "#1a0c00" },
  },
  {
    id: "meet",
    name: "Pager Meet",
    builds: "calling apps",
    line: "Video calls on Mac and iPhone, straight from your device to theirs.",
    points: [
      "Calls go device to device, encrypted. Nothing to sign up for.",
      "Ring someone, or send a link to a room for up to six.",
      "Native apps in Rust and Swift on Media over QUIC and iroh.",
    ],
    role: "Designed and built it",
    url: "https://meet.pager.chat",
    urlLabel: "meet.pager.chat",
    tech: ["Rust", "GPUI", "Swift", "Media over QUIC", "iroh"],
    status: "Live on Mac, iPhone in TestFlight",
    color: { block: "#fcefd2", on: "#4a2f00", accent: "#f2ae1c", onAccent: "#1a1400" },
  },
  {
    id: "bunk",
    name: "Bunk",
    builds: "Mac VMs",
    line: "Real macOS and Linux machines in seconds, for you and your AI agents: a CLI, an MCP connector, iPhone simulators and GitHub Actions runners.",
    points: [
      "Machines, simulators and CI on a Mac you already own, free.",
      "A Mac for your agent, over the CLI or MCP.",
      "Linux on the same Macs, and Macs shared with a team.",
    ],
    role: "Designed and built it",
    url: "https://bunk.host",
    urlLabel: "bunk.host",
    tech: ["macOS VMs", "CLI", "MCP", "GitHub Actions"],
    status: "Free on a Mac you own",
    // Bunk's site is monochrome (near-black primary on a warm white); its blue is Riven's.
    color: { block: "#ecebe5", on: "#202329", accent: "#0d0f12", onAccent: "#ffffff" },
  },
  {
    id: "pulse",
    name: "Pulse",
    builds: "health tools",
    line: "An open health platform: drop in a lab report and see it on your body, with your wearable's days beside it.",
    points: [
      "Reflect reads every result on a lab report and places it where it belongs.",
      "Open models turn a strap's raw signals into sleep, recovery and rhythm.",
      "Open at every layer, from the sensor to the page your doctor sees.",
    ],
    role: "Designed and built it",
    url: "https://reflect.pulse.nitish.sh",
    urlLabel: "reflect.pulse.nitish.sh",
    tech: ["TypeScript", "Swift", "Python", "BLE", "three.js"],
    status: "Reflect is live",
    color: { block: "#ddf5e4", on: "#0b3d22", accent: "#1e9e5a", onAccent: "#ffffff" },
  },
  {
    id: "silo",
    name: "Silo",
    builds: "workspaces",
    line: "Terminals, browsers, AI agents and files in one native Mac app, kept alive by a server on any machine you own.",
    points: [
      "Native, in Rust on GPUI, with a real terminal (libghostty) and a full Chromium browser.",
      "Everything runs on a server you own: close the app and your shells and agents keep going.",
      "Agents drive terminals and browsers through MCP, under grants you can revoke.",
    ],
    role: "Designed and built it",
    url: "https://github.com/nitishxyz/silo",
    urlLabel: "github.com/nitishxyz/silo",
    repo: "https://github.com/nitishxyz/silo",
    tech: ["Rust", "GPUI", "libghostty", "iroh", "MCP"],
    status: "Shipping for macOS",
    color: { block: "#e3e6ff", on: "#161a4a", accent: "#5b6cff", onAccent: "#ffffff" },
  },
  {
    id: "riven",
    name: "Riven",
    builds: "money apps",
    line: "Get paid in dollars from anywhere: USD and EUR account details, held as USDC in your own wallet, and wallets for your AI agents.",
    points: [
      "Bank transfers in, stablecoins held self-custodially, cash out to banks in the US, UK, Europe and Latin America.",
      "Invoices that settle themselves.",
      "Agent wallets with spending limits, over MCP and x402.",
    ],
    role: "Designed and built it",
    url: "https://riven.cash",
    urlLabel: "riven.cash",
    tech: ["Solana", "Expo", "Hono", "Drizzle", "Privy", "x402"],
    status: "Live on iOS, Android and web",
    award: {
      label: "Honorable mention · Colosseum Frontier",
      url: "https://blog.colosseum.com/announcing-the-winners-of-the-solana-frontier-hackathon/#honorable-mentions",
    },
    color: { block: "#dce9fe", on: "#0e2452", accent: "#4285f4", onAccent: "#ffffff" },
  },
  {
    id: "tides",
    name: "Tides",
    builds: "astrology apps",
    line: "Vedic astrology for your body and your day: one clear reading each morning and three small things to do.",
    points: [
      "One word for the day, and one line saying why.",
      "Three small things, sized to you: eat, move, rest.",
      "Every position and date is computed; AI only words it.",
    ],
    role: "Designed and built it",
    tech: ["Swift", "SwiftUI", "TypeScript", "Hono", "Postgres"],
    status: "In development for iPhone",
    // Tides' moonlit indigo, in its night values (apps/ios Palette.swift, Hue.moon dark).
    color: { block: "#1d2245", on: "#dee3ff", accent: "#aeb9ff", onAccent: "#0e1014" },
  },
  {
    id: "otto",
    name: "otto",
    builds: "coding agents",
    line: "A local-first AI coding agent: one runtime, in your terminal, a desktop app or your own server.",
    points: [
      "One runtime behind every surface: CLI, TUI, web, desktop, embeddable server.",
      "Any provider, swapped at runtime. Your code, your machine, your keys.",
      "Tools, MCP, skills and approvals, per project or global.",
    ],
    role: "Designed and built it",
    url: "https://ottocode.io",
    urlLabel: "ottocode.io",
    repo: "https://github.com/nitishxyz/otto",
    tech: ["TypeScript", "Bun", "Hono", "Tauri", "ai-sdk"],
    status: "Open source, MIT",
    color: { block: "#fde2dc", on: "#4d1410", accent: "#c9403a", onAccent: "#ffffff" },
  },
];

/** Earlier things, shown small: a name, a line, a link. */
export interface SmallProject {
  name: string;
  line: string;
  url: string;
  tech: string[];
  award?: { label: string; url: string };
}

export const smallProjects: SmallProject[] = [
  {
    name: "solforge",
    line: "A local Solana dev suite. Fast startup, mainnet program cloning.",
    url: "https://solforge.sh",
    tech: ["Bun", "Vite", "SST", "AWS"],
    award: {
      label: "Honorable mention · Colosseum Cypherpunk",
      url: "https://blog.colosseum.com/announcing-the-winners-of-the-solana-cypherpunk-hackathon/#infrastructure-track",
    },
  },
  {
    name: "soljar",
    line: "Receive bank and USDC transfers. Wallet, swaps and a fiat off-ramp.",
    url: "https://soljar.xyz",
    tech: ["Expo", "React Native", "Hono", "Cloudflare"],
  },
  {
    name: "snaplog",
    line: "A thread of quick notes that grows into a real blog post.",
    url: "https://snaplog.ai",
    tech: ["Next.js", "PostgreSQL", "ai-sdk", "Gemini"],
  },
];

export interface Job {
  company: string;
  /** The company's logo (src/lab/assets/companies, from its LinkedIn page). */
  logo?: string;
  url?: string;
  role: string;
  period: string;
  line: string;
}

export const jobs: Job[] = [
  // Now Mirage Research (a biotech lab); the work here was on Mirage, its social network (mirage.foundation).
  { company: "Mirage Research", logo: mirageLogo, url: "https://mirage.foundation", role: "Senior Software Engineer", period: "2026 — Now", line: "A decentralized social network: its iOS and Android app, and the node's APIs." },
  { company: "Ngrave", logo: ngraveLogo, url: "https://ngrave.io", role: "Senior Mobile Engineer", period: "2025 — 2026", line: "Moved the Liquid wallet to Expo and the New Architecture." },
  { company: "Suptho", logo: supthoLogo, role: "Full-Stack Developer", period: "2022 — 2025", line: "Owned the stack as a map-based social app grew to 87k+ users." },
  { company: "Sontse Technology", logo: sontseLogo, role: "React Native Developer", period: "2021 — 2022", line: "Built a social app MVP from concept to release." },
  { company: "Shapeman Technologies", logo: shapemanLogo, role: "React Native Developer", period: "2020 — 2021", line: "Cross-platform apps for consultancy clients." },
];

export const contact = {
  email: "me@nitish.sh",
  socials: [
    { label: "GitHub", url: "https://github.com/nitishxyz" },
    { label: "X", url: "https://x.com/nitishxyz" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/nitishxyz/" },
  ],
  resume: "/resume.pdf",
};

/** The homepage's description for search results and shared links (155 characters at most). */
export const HOME_DESCRIPTION =
  "Nitish Sharma, senior software engineer, mobile and full-stack. I build Pager, Pager Meet, Bunk, Pulse and Silo: React Native, TypeScript, Rust and Swift.";

/** A lab page's path once it is live: "/lab/blog/x/" → "/blog/x/". */
export function livePath(path: string): string {
  return path.replace(/^\/lab(?=\/)/, "") || "/";
}

/** The homepage. Its two views (grid, panels) switch in place there (Home.tsx). */
export const HOME = "/";

/** Where the blog lives. */
export const BLOG_BASE = "/blog";

/** A post, as the Astro page hands it to the React page. */
export interface PostLink {
  /** The post's id in the blog collection (its slug). */
  id: string;
  title: string;
  description: string;
  href: string;
  /** "Mar 2025". */
  date: string;
  /** Reading time, in minutes. */
  minutes: number;
  /** The pastel this post wears wherever it appears (see `postTint`). */
  tint: Tint;
}

export interface Tint {
  block: string;
  on: string;
  accent: string;
}

/**
 * A post's colour: the projects' pastels in turn, oldest post first, so a post keeps its colour
 * when a newer one is published. `index` counts from the oldest post (0).
 */
export function postTint(index: number): Tint {
  const order: FlagshipId[] = ["meet", "pulse", "otto", "silo", "riven", "pager"];
  const { block, on, accent } = flagship(order[index % order.length] as FlagshipId).color;
  return { block, on, accent };
}

export function flagship(id: FlagshipId): Flagship {
  const f = flagships.find((p) => p.id === id);
  if (!f) throw new Error(`no flagship ${id}`);
  return f;
}
