import { searchService } from "./searchService";
import { useAsyncResource } from "./useAsyncResource";
import type { NoResultsHelp, SearchRequest, SearchResponse } from "./types";

const loadResults = (key: string, signal: AbortSignal): Promise<SearchResponse> =>
  searchService.search(JSON.parse(key) as SearchRequest, signal);

const loadHelp = (key: string, signal: AbortSignal): Promise<NoResultsHelp> =>
  searchService.noResultsHelp(key, signal);

/** Results for the results page. The previous results stay in `data` while new ones load. */
export function useSearchResults(request: SearchRequest) {
  return useAsyncResource(JSON.stringify(request), loadResults);
}

/** Alternative words, related categories and similar products, for the "no results" screen. */
export function useNoResultsHelp(query: string) {
  return useAsyncResource(query, loadHelp);
}
