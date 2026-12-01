import { useSyncExternalStore } from "react";
import { getHistoryStore } from "./historyStore";

/** Recent searches for the current visitor. Pass the user id once sign-in exists. */
export function useSearchHistory(userId?: string | null) {
  const store = getHistoryStore(userId);
  const items = useSyncExternalStore(store.subscribe, store.getAll, store.getAll);
  return { items, add: store.add, remove: store.remove, clear: store.clear };
}
