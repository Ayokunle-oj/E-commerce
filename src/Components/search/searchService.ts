// The ONE place the app chooses its search backend.
// Today: the local engine over the demo catalogue.
// Later: write an object that implements SearchService by calling your API (fetch the same
// request shape, return the same response shape) and export it here instead. No component,
// hook or page imports the engine directly, so nothing else has to change.
import { getCatalog } from "./catalog";
import { createSearchEngine } from "./localSearchEngine";
import { SYNONYM_GROUPS } from "./synonyms";
import type { SearchService } from "./types";

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException("Search was cancelled", "AbortError");
}

export function createLocalSearchService(): SearchService {
  // Built on first use, so the index costs nothing until someone actually searches.
  let engine: ReturnType<typeof createSearchEngine> | null = null;
  const getEngine = () =>
    (engine ??= createSearchEngine({ products: getCatalog(), synonymGroups: SYNONYM_GROUPS }));

  // async + signal check: the same shape a network call has, so callers already handle it.
  return {
    async search(request, signal) {
      throwIfAborted(signal);
      return getEngine().search(request);
    },
    async suggest(query, signal) {
      throwIfAborted(signal);
      return getEngine().suggest(query);
    },
    async discover(signal) {
      throwIfAborted(signal);
      return getEngine().discover();
    },
    async noResultsHelp(query, signal) {
      throwIfAborted(signal);
      return getEngine().noResultsHelp(query);
    },
  };
}

export const searchService: SearchService = createLocalSearchService();
