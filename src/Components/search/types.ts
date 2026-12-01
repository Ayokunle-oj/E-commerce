import type { Product } from "../../types/product";

export type SortKey =
  | "relevance"
  | "price-asc"
  | "price-desc"
  | "newest"
  | "best-selling"
  | "rating";

export interface SearchFilters {
  categories: string[];
  brands: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number; // 4 means "4 stars and up"
  inStock: boolean;
  onSale: boolean; // only products with a real price drop
}

export interface SearchRequest {
  query: string;
  filters: SearchFilters;
  sort: SortKey;
  limit?: number; // how many products to return (the first N)
}

export interface FacetCount {
  value: string;
  count: number;
}

export interface SearchResponse {
  query: string;
  total: number; // matches after filters
  unfilteredTotal: number; // matches before filters, so the page can say "filters hid N"
  products: Product[]; // the first `limit` of them
  categories: FacetCount[]; // counts for the filter panel
  brands: FacetCount[];
  priceRange: { min: number; max: number } | null;
  correctedQuery?: string; // set when a misspelling was fixed to find these results
  relaxed: boolean; // true when not every word matched, so results match only some words
}

export interface SuggestResponse {
  terms: { text: string; matchLength: number }[]; // matchLength: how many leading characters the typed text covers
  products: Product[];
  categories: string[];
  brands: string[];
  correctedQuery?: string;
}

export interface DiscoveryResponse {
  trending: string[];
  categories: string[];
  products: Product[];
}

export interface NoResultsHelp {
  alternativeTerms: string[];
  relatedCategories: string[];
  similarProducts: Product[];
}

/**
 * Everything the search UI needs from "the search backend". The local engine implements it
 * today. To use a real API, write another object with these four methods (each returns a
 * Promise already) and change the one export in searchService.ts.
 */
export interface SearchService {
  search(request: SearchRequest, signal?: AbortSignal): Promise<SearchResponse>;
  suggest(query: string, signal?: AbortSignal): Promise<SuggestResponse>;
  discover(signal?: AbortSignal): Promise<DiscoveryResponse>;
  noResultsHelp(query: string, signal?: AbortSignal): Promise<NoResultsHelp>;
}

export const EMPTY_FILTERS: SearchFilters = {
  categories: [],
  brands: [],
  inStock: false,
  onSale: false,
};
