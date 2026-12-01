// Search state <-> the address bar. The URL is the source of truth for the results page, so a
// refresh, the back button and a shared link all give the same results.
//   /search?q=phone&cat=Phones&cat=Bags&brand=Tecnova&min=5000&max=90000&rating=4&stock=1&sale=1&sort=price-asc
// Defaults are left out to keep addresses short.
import { EMPTY_FILTERS, type SearchFilters, type SearchRequest, type SortKey } from "./types";

export const SEARCH_PATH = "/search";
export const CATEGORIES_PATH = "/categories";

const SORT_KEYS: readonly SortKey[] = [
  "relevance",
  "price-asc",
  "price-desc",
  "newest",
  "best-selling",
  "rating",
];

export const SORT_LABELS: Record<SortKey, string> = {
  relevance: "Most relevant",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  newest: "Newest",
  "best-selling": "Best selling",
  rating: "Highest rated",
};

export const MAX_QUERY_LENGTH = 100;

function readNumber(value: string | null): number | undefined {
  if (value === null || value.trim() === "") return undefined;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : undefined;
}

export function parseSearchParams(params: URLSearchParams): Omit<SearchRequest, "limit"> {
  const sort = params.get("sort") as SortKey | null;
  const minRating = readNumber(params.get("rating"));
  const filters: SearchFilters = {
    categories: params.getAll("cat").filter(Boolean),
    brands: params.getAll("brand").filter(Boolean),
    minPrice: readNumber(params.get("min")),
    maxPrice: readNumber(params.get("max")),
    minRating: minRating !== undefined && minRating > 0 && minRating <= 5 ? minRating : undefined,
    inStock: params.get("stock") === "1",
    onSale: params.get("sale") === "1",
  };
  return {
    query: (params.get("q") ?? "").trim().slice(0, MAX_QUERY_LENGTH),
    filters,
    sort: sort && SORT_KEYS.includes(sort) ? sort : "relevance",
  };
}

export function toSearchParams(state: Omit<SearchRequest, "limit">): URLSearchParams {
  const params = new URLSearchParams();
  const { query, filters, sort } = state;
  if (query.trim()) params.set("q", query.trim());
  filters.categories.forEach((value) => params.append("cat", value));
  filters.brands.forEach((value) => params.append("brand", value));
  if (filters.minPrice !== undefined) params.set("min", String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set("max", String(filters.maxPrice));
  if (filters.minRating !== undefined) params.set("rating", String(filters.minRating));
  if (filters.inStock) params.set("stock", "1");
  if (filters.onSale) params.set("sale", "1");
  if (sort !== "relevance") params.set("sort", sort);
  return params;
}

export function searchUrl(query: string, filters: Partial<SearchFilters> = {}): string {
  const qs = toSearchParams({
    query,
    filters: { ...EMPTY_FILTERS, ...filters },
    sort: "relevance",
  }).toString();
  return qs ? `${SEARCH_PATH}?${qs}` : SEARCH_PATH;
}

export const categoryUrl = (category: string) =>
  `${CATEGORIES_PATH}?cat=${encodeURIComponent(category)}`;

export function countActiveFilters(filters: SearchFilters): number {
  return (
    filters.categories.length +
    filters.brands.length +
    (filters.minPrice !== undefined || filters.maxPrice !== undefined ? 1 : 0) +
    (filters.minRating !== undefined ? 1 : 0) +
    (filters.inStock ? 1 : 0) +
    (filters.onSale ? 1 : 0)
  );
}
