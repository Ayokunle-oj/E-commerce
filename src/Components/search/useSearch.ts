// What the search box shows in its dropdown: recent/trending/popular when empty, live
// suggestions when typing. All data comes through searchService, never the engine directly.
import { useDebouncedQuery } from "./useDebouncedQuery";
import { useAsyncResource } from "./useAsyncResource";
import { searchService } from "./searchService";
import type { DiscoveryResponse, SuggestResponse } from "./types";

export const SUGGEST_DEBOUNCE_MS = 150;

type SuggestionData =
  | { mode: "discover"; discover: DiscoveryResponse }
  | { mode: "suggest"; suggest: SuggestResponse };

// Keys: "d" for the empty box, "s:<text>" for typed text.
async function loadSuggestions(key: string, signal: AbortSignal): Promise<SuggestionData> {
  if (key === "d") return { mode: "discover", discover: await searchService.discover(signal) };
  return { mode: "suggest", suggest: await searchService.suggest(key.slice(2), signal) };
}

export function useSearch(rawQuery: string, enabled: boolean) {
  const query = useDebouncedQuery(rawQuery.trim().replace(/\s+/g, " "), SUGGEST_DEBOUNCE_MS);
  const key = enabled ? (query === "" ? "d" : `s:${query}`) : null;
  const { data, status, retry } = useAsyncResource(key, loadSuggestions);
  return {
    status,
    discover: data?.mode === "discover" ? data.discover : undefined,
    suggest: data?.mode === "suggest" ? data.suggest : undefined,
    retry,
  };
}
