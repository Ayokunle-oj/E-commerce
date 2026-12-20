import { useEffect, useState } from "react";

// Counts down whole seconds, for "Resend code in 0:28". restart(seconds) begins again.
export function useCountdown(initialSeconds: number) {
  const [endsAt, setEndsAt] = useState(() => Date.now() + initialSeconds * 1000);
  const [left, setLeft] = useState(initialSeconds);

  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [endsAt]);

  return { left, restart: (seconds: number) => setEndsAt(Date.now() + seconds * 1000) };
}
