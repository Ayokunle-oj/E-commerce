// Recent searches. Guests: stored in this browser's localStorage.
//
// To sync history with a signed-in account later: write a second SearchHistoryStore that
// reads and writes through the API, and make `getHistoryStore(userId)` return it for a signed-in
// user. Use `mergeHistories` to fold the guest list into the account list at sign-in. The hook
// and the UI only know the SearchHistoryStore interface, so they do not change.
export const MAX_HISTORY = 10;

export interface SearchHistoryStore {
  /** The same array instance until something changes (required by useSyncExternalStore). */
  getAll(): readonly string[];
  add(term: string): void;
  remove(term: string): void;
  clear(): void;
  subscribe(listener: () => void): () => void;
}

const clean = (term: string) => term.trim().replace(/\s+/g, " ").slice(0, 100);
const sameTerm = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Newest first, no duplicates (ignoring case), at most MAX_HISTORY. */
export function mergeHistories(newest: readonly string[], older: readonly string[]): string[] {
  const out: string[] = [];
  for (const term of [...newest, ...older]) {
    if (term && !out.some((existing) => sameTerm(existing, term))) out.push(term);
  }
  return out.slice(0, MAX_HISTORY);
}

export function createLocalHistoryStore(scope = "guest"): SearchHistoryStore {
  const key = `search-history:v1:${scope}`;
  const listeners = new Set<() => void>();
  const empty: readonly string[] = [];

  function read(): readonly string[] {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
      if (!Array.isArray(parsed)) return empty;
      return mergeHistories(parsed.filter((item): item is string => typeof item === "string"), []);
    } catch {
      return empty; // storage blocked (private mode) or corrupted: behave as "no history"
    }
  }

  let snapshot = read();

  function write(next: readonly string[]) {
    snapshot = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Storage full or blocked: history still works for this visit, it just will not persist.
    }
    listeners.forEach((listener) => listener());
  }

  // Another tab changed the history: pick it up.
  if (typeof window !== "undefined") {
    window.addEventListener("storage", (event) => {
      if (event.key !== key) return;
      snapshot = read();
      listeners.forEach((listener) => listener());
    });
  }

  return {
    getAll: () => snapshot,
    add(term) {
      const value = clean(term);
      if (!value) return;
      if (snapshot[0] === value) return; // already the latest: nothing to do
      write(mergeHistories([value], snapshot));
    },
    remove(term) {
      write(snapshot.filter((item) => !sameTerm(item, term)));
    },
    clear() {
      if (snapshot.length > 0) write(empty);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

// No sign-in exists yet, so everyone is a guest. When it does, pass the user id here.
const stores = new Map<string, SearchHistoryStore>();
export function getHistoryStore(userId?: string | null): SearchHistoryStore {
  const scope = userId ?? "guest";
  let store = stores.get(scope);
  if (!store) {
    store = createLocalHistoryStore(scope);
    stores.set(scope, store);
  }
  return store;
}
