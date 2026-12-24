import type { ComponentProps } from "react";
import { HugeiconsIcon } from "@hugeicons/react";

type Props = Omit<ComponentProps<typeof HugeiconsIcon>, "color"> & { color?: string };

/**
 * Render only approved Hugeicons glyphs imported from the licensed icon pack.
 * Match the source node's size, stroke and orientation at each use. Custom
 * source menu geometry remains a separate component; no generic substitute.
 */
export function PortfolioIcon({ color = "currentColor", ...props }: Props) {
  return <HugeiconsIcon {...props} color={color} />;
}
