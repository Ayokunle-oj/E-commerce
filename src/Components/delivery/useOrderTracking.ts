import { useCallback, useEffect, useState } from "react";
import {
  fetchOrder,
  fetchTracking,
  watchTracking,
} from "../../services/deliveryService";
import type { TrackedOrder, TrackingSnapshot } from "../../types/delivery";

type Loaded =
  | { status: "loading" }
  | { status: "error" }
  | { status: "missing" }
  | { status: "ready"; order: TrackedOrder; snapshot: TrackingSnapshot };

// Remembers which order (and which load attempt) the result belongs to,
// so a result for an old order is never shown for a new one.
interface State {
  key: string;
  value: Loaded;
}
const LOADING: Loaded = { status: "loading" };

/** Loads one order. With live on (the default) it keeps the tracking snapshot up to date while the page is open. */
export function useOrderTracking(orderId: string, live = true) {
  const [state, setState] = useState<State>({ key: "", value: LOADING });
  const [attempt, setAttempt] = useState(0);
  const key = `${orderId}#${attempt}`;

  useEffect(() => {
    let cancelled = false;
    let stop = () => {};

    Promise.all([fetchOrder(orderId), fetchTracking(orderId)])
      .then(([order, snapshot]) => {
        if (cancelled) return;
        if (!order || !snapshot) {
          setState({ key, value: { status: "missing" } });
          return;
        }
        setState({ key, value: { status: "ready", order, snapshot } });
        if (!live) return;
        stop = watchTracking(orderId, (next) => {
          if (!cancelled)
            setState({
              key,
              value: { status: "ready", order, snapshot: next },
            });
        });
      })
      .catch(() => {
        if (!cancelled) setState({ key, value: { status: "error" } });
      });

    return () => {
      cancelled = true;
      stop();
    };
  }, [orderId, key, live]);

  /** Reloads everything: used after a failed load and after delivery is confirmed. */
  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { state: state.key === key ? state.value : LOADING, reload };
}
