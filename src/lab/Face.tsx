import { Blobatar } from "@blobatar/react";
import { type Expression, happy, idle, love, surprised } from "blobatar/expression";
import "blobatar/motion.css";

export { happy, idle, love, surprised };
export type { Expression };

/**
 * A face from a name (https://blobatar.dev), inline SVG, moving when pointed at: the same faces
 * as Pager Meet. Sized by CSS (`width`/`height` on the class) unless `size` is given.
 * "Nitish" is the site's own face.
 */
export function Face({
  name,
  size,
  expression = idle,
  animate = "hover",
  className,
}: {
  name: string;
  size?: number;
  expression?: Expression;
  /** "hover" (default): still until pointed at. "always" keeps every face's idle motion running,
   *  which costs a style recalculation every frame per face; use it sparingly. */
  animate?: "hover" | "always";
  className?: string;
}) {
  return (
    <Blobatar
      name={name}
      animate={animate}
      expression={expression}
      size={size}
      className={className ? `face ${className}` : "face"}
    />
  );
}
