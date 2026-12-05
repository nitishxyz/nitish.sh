import agentDetail from "../assets/riven/agent-detail.webp?url";
import agentPayment from "../assets/riven/agent-payment.webp?url";
import agentWallets from "../assets/riven/agent-wallets.webp?url";
import cash from "../assets/riven/cash.webp?url";
import home from "../assets/riven/home.webp?url";
import invoicePaid from "../assets/riven/invoice-paid.webp?url";
import portfolio from "../assets/riven/portfolio.webp?url";
import { useTimeline } from "./hooks";
import { Phone } from "./Reel";
import type { MiniProps } from "./types";
import "./phones.css";

// Riven's own screens (its landing page's and its deck's). Left: where money sits. Middle: an
// invoice being paid into the account. Right: an agent's wallet, its limits, a payment it made.
const LEFT = [cash, portfolio];
const MIDDLE = [home, invoicePaid];
const RIGHT = [agentWallets, agentDetail, agentPayment];

/** One phone changes per step: [left, middle, right] screen, then how long it holds. */
const STEPS = [
  { at: [0, 0, 0], ms: 1700 },
  { at: [0, 1, 0], ms: 2600 },
  { at: [0, 1, 1], ms: 2400 },
  { at: [0, 1, 2], ms: 2600 },
  { at: [1, 1, 2], ms: 2200 },
  { at: [1, 0, 2], ms: 1500 },
  { at: [1, 0, 0], ms: 1400 },
] as const;
const BEATS = STEPS.map((s) => s.ms);

export function RivenMini({ playing }: MiniProps) {
  const [l, m, r] = STEPS[useTimeline(BEATS, playing, 2)]!.at;
  return (
    <div className="phones">
      <Phone className="phones-side reel-float" shots={LEFT} index={l} />
      <Phone className="phones-main reel-float" shots={MIDDLE} index={m} />
      <Phone className="phones-side reel-float" shots={RIGHT} index={r} />
    </div>
  );
}
