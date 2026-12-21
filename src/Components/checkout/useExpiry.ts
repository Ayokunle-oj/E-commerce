import { useEffect, useRef, useState } from "react";

/**
 * Counts down to a real clock time (not "30 minutes from when this screen opened"), so a refresh
 * or a sleeping phone can never make the timer drift. Calls onExpire once, when it reaches zero.
 */
export function useExpiry(expiresAtIso: string, onExpire: () => void) {
  const end = new Date(expiresAtIso).getTime();
  const [now, setNow] = useState(() => Date.now());
  const fired = useRef(false);
  const latest = useRef(onExpire);
  useEffect(() => {
    latest.current = onExpire;
  });

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, []);

  const secondsLeft = Number.isFinite(end) ? Math.max(0, Math.ceil((end - now) / 1000)) : 0;

  useEffect(() => {
    if (secondsLeft === 0 && !fired.current) {
      fired.current = true;
      latest.current();
    }
  }, [secondsLeft]);

  const m = Math.floor(secondsLeft / 60);
  const s = secondsLeft % 60;
  return { secondsLeft, label: `${m}:${String(s).padStart(2, "0")}` };
}
