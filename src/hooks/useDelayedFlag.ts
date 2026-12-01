import { useEffect, useState } from "react";

export const SKELETON_DELAY_MS = 180;

export function useDelayedFlag(
  active: boolean,
  delay = SKELETON_DELAY_MS,
): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!active) return;

    const timeout = window.setTimeout(() => setVisible(true), delay);
    return () => window.clearTimeout(timeout);
  }, [active, delay]);

  return active && visible;
}
