import { useCallback, useEffect, useState } from "react";

interface Settled<T> {
  key: string;
  attempt: number;
  data?: T;
  failed: boolean;
}

export type ResourceStatus = "idle" | "loading" | "ready" | "error";

/**
 * Loads data for a key and keeps the previous data on screen while the next key loads
 * (so lists do not flash empty between keystrokes). Cancels the old request when the key
 * changes, ignores answers that arrive late, and can retry after a failure.
 * Pass key = null to do nothing. `load` must be a stable function (declare it outside the component).
 */
export function useAsyncResource<T>(
  key: string | null,
  load: (key: string, signal: AbortSignal) => Promise<T>,
) {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  useEffect(() => {
    if (key === null) return;
    const controller = new AbortController();
    load(key, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setSettled({ key, attempt, data, failed: false });
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setSettled((previous) => ({ key, attempt, data: previous?.data, failed: true }));
      });
    return () => controller.abort();
  }, [key, load, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const current = settled !== null && settled.key === key && settled.attempt === attempt;
  const status: ResourceStatus =
    key === null ? "idle" : !current ? "loading" : settled.failed ? "error" : "ready";

  return { data: settled?.data, status, retry };
}
