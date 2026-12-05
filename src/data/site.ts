export type Pose = "wave" | "walk" | "point" | "hammer" | "read" | "sit";
export type Thing = "robot" | "invoice" | "anvil" | "jar" | "notes" | "wallet" | "pin";

export interface Project {
  name: string;
  line: string;
  url: string;
  tech: string[];
  thing: Thing;
  pose: Pose;
  award?: { label: string; url: string };
}

export const projects: Project[] = [
  {
    name: "otto",
    line: "An AI coding agent for the terminal, desktop and server, with one shared core.",
    url: "https://ottocode.io",
    tech: ["TypeScript", "Bun", "Tauri", "Hono", "ai-sdk"],
    thing: "robot",
    pose: "point",
  },
  {
    name: "riven",
    line: "Solana payments and invoicing, with USD/EUR bank rails and a wallet per agent.",
    url: "https://riven.cash",
    tech: ["Solana", "Hono", "Drizzle", "Privy", "x402"],
    thing: "invoice",
    pose: "point",
    award: {
      label: "Honorable mention · Colosseum Frontier",
      url: "https://blog.colosseum.com/announcing-the-winners-of-the-solana-frontier-hackathon/#honorable-mentions",
    },
  },
  {
    name: "solforge",
    line: "A local Solana dev suite. Fast startup, mainnet program cloning.",
    url: "https://solforge.sh",
    tech: ["Bun", "Vite", "SST", "AWS"],
    thing: "anvil",
    pose: "hammer",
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
    thing: "jar",
    pose: "wave",
  },
  {
    name: "snaplog",
    line: "A thread of quick notes that grows into a real blog post.",
    url: "https://snaplog.ai",
    tech: ["Next.js", "PostgreSQL", "ai-sdk", "Gemini"],
    thing: "notes",
    pose: "read",
  },
];

export interface Job {
  company: string;
  url?: string;
  role: string;
  period: string;
  line: string;
  thing?: Thing;
}

export const jobs: Job[] = [
  {
    company: "Ngrave",
    url: "https://ngrave.io",
    role: "Senior Mobile Engineer",
    period: "2025 — 2026",
    line: "Moved the Liquid wallet to Expo and the New Architecture.",
    thing: "wallet",
  },
  {
    company: "Suptho",
    role: "Full-Stack Developer",
    period: "2022 — 2025",
    line: "Owned the stack as a map-based social app grew to 87k+ users.",
    thing: "pin",
  },
  {
    company: "Sontse Technology",
    role: "React Native Developer",
    period: "2021 — 2022",
    line: "Built a social app MVP from concept to release.",
  },
  {
    company: "Shapeman Technologies",
    role: "React Native Developer",
    period: "2020 — 2021",
    line: "Cross-platform apps for consultancy clients.",
  },
];
