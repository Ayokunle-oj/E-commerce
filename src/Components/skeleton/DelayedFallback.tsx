import type { ReactNode } from "react";
import { SKELETON_DELAY_MS, useDelayedFlag } from "../../hooks/useDelayedFlag";
import "./skeleton.css";

/**
 * For <Suspense fallback>. A page file that is already cached (or arrives in a blink) shows no
 * skeleton at all. If it takes longer than the delay, the page-shaped skeleton appears.
 * Until then an empty box holds the page's space, so nothing around it jumps.
 */
function DelayedFallback({
  children,
  delay = SKELETON_DELAY_MS,
}: {
  children: ReactNode;
  delay?: number;
}) {
  const visible = useDelayedFlag(true, delay);
  if (visible) return <>{children}</>;
  return <div className="skeleton-reserve" aria-hidden="true" />;
}

export default DelayedFallback;
