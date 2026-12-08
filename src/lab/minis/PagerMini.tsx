import { PagerBuilt } from "./pager/PagerBuilt";
import type { MiniProps } from "./types";

// Pager for Mac, rebuilt in code at the real app's proportions (pager/PagerBuilt.tsx): the
// shared support@ inbox, the Support agent's reply waiting for approval, approved, going out.
export function PagerMini({ playing }: MiniProps) {
  return <PagerBuilt playing={playing} />;
}
