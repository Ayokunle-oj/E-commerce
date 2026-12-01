import { useEffect, useState } from "react";

interface Options {
  /** Always show the bar while the page is within this many px of the top. */
  topOffset?: number;
  /** Scroll distance (px) needed before the bar hides. Avoids flicker. */
  hideThreshold?: number;
  /** Scroll distance (px) needed before the bar comes back. Keep small so it feels instant. */
  showThreshold?: number;
}

/**
 * Returns true when the bar should be hidden:
 * - hides when the user scrolls down the page (finger swipes up)
 * - shows again right away when the user scrolls back up
 * - always visible near the top of the page
 */
export function useHideOnScroll({
  topOffset = 24,
  hideThreshold = 10,
  showThreshold = 3,
}: Options = {}) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      ticking = false;

      // Clamp so iOS rubber-band bounce (negative / past-the-end values)
      // is not mistaken for a real scroll direction change.
      const maxY = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        0,
      );
      const y = Math.min(Math.max(window.scrollY, 0), maxY);
      const delta = y - lastY;

      if (y <= topOffset) {
        setHidden(false);
        lastY = y;
        return;
      }

      if (delta > hideThreshold) {
        setHidden(true);
        lastY = y;
      } else if (delta < -showThreshold) {
        setHidden(false);
        lastY = y;
      }
      // Small movements: keep lastY so slow scrolls still add up.
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [topOffset, hideThreshold, showThreshold]);

  return hidden;
}
