import { useMemo, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { SearchX, X } from "lucide-react";
import { SearchBar } from "../../Components/search/SearchBar";
import FilterButton from "../categories/sub_categories/FilterButton";
import ProductGrid from "../../Components/products/productGrid/ProductGrid";
import ModalDialog from "../../Components/Ui/ModalDialog";
import EmptyState from "../../Components/Ui/EmptyState";
import { Button } from "../../Components/Ui/Button";
import { SearchFilters } from "../../Components/search/SearchFilters";
import { NoResults } from "../../Components/search/NoResults";
import { formatNaira } from "../../Components/search/format";
import {
  countActiveFilters,
  parseSearchParams,
  SORT_LABELS,
  searchUrl,
  toSearchParams,
} from "../../Components/search/searchParams";
import { EMPTY_FILTERS, type SearchFilters as Filters, type SortKey } from "../../Components/search/types";
import { useSearchResults } from "../../Components/search/useSearchResults";
import "./searchResults.css";

const PAGE_SIZE = 20;

interface Chip {
  key: string;
  label: string;
  onRemove: () => void;
}

function SearchResults() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  // The address is the single source of truth: query, filters and sort all live in it.
  const paramsKey = params.toString();
  const state = useMemo(() => parseSearchParams(new URLSearchParams(paramsKey)), [paramsKey]);
  const { query, filters, sort } = state;

  // "Show more" count, forgotten automatically whenever the address changes
  const [shown, setShown] = useState({ key: "", count: PAGE_SIZE });
  const limit = shown.key === paramsKey ? shown.count : PAGE_SIZE;

  const { data, status, retry } = useSearchResults({ ...state, limit });
  const activeCount = countActiveFilters(filters);

  // Filter and sort changes replace the history entry, so Back leaves the page, not the last tick box.
  const update = (patch: Partial<typeof state>) =>
    setParams(toSearchParams({ ...state, ...patch }), { replace: true });
  const updateFilters = (patch: Partial<Filters>) => update({ filters: { ...filters, ...patch } });
  const clearFilters = () => update({ filters: EMPTY_FILTERS });

  const chips: Chip[] = [
    ...filters.categories.map((value) => ({
      key: `cat-${value}`,
      label: value,
      onRemove: () => updateFilters({ categories: filters.categories.filter((x) => x !== value) }),
    })),
    ...filters.brands.map((value) => ({
      key: `brand-${value}`,
      label: value,
      onRemove: () => updateFilters({ brands: filters.brands.filter((x) => x !== value) }),
    })),
  ];
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const { minPrice: lo, maxPrice: hi } = filters;
    chips.push({
      key: "price",
      label:
        lo !== undefined && hi !== undefined
          ? `${formatNaira(lo)} – ${formatNaira(hi)}`
          : lo !== undefined
            ? `From ${formatNaira(lo)}`
            : `Up to ${formatNaira(hi ?? 0)}`,
      onRemove: () => updateFilters({ minPrice: undefined, maxPrice: undefined }),
    });
  }
  if (filters.minRating !== undefined) {
    chips.push({
      key: "rating",
      label: `${filters.minRating}★ & up`,
      onRemove: () => updateFilters({ minRating: undefined }),
    });
  }
  if (filters.inStock) chips.push({ key: "stock", label: "In stock", onRemove: () => updateFilters({ inStock: false }) });
  if (filters.onSale) chips.push({ key: "sale", label: "On sale", onRemove: () => updateFilters({ onSale: false }) });

  const total = data?.total ?? 0;
  const loadingFirst = status === "loading" && !data;
  const refreshing = status === "loading" && !!data;

  const filterPanel = data && (
    <SearchFilters
      filters={filters}
      categories={data.categories}
      brands={data.brands}
      priceRange={data.priceRange}
      onChange={updateFilters}
    />
  );

  return (
    <div className="search-results">
      {/* The navbar has the search box from tablet up; phones get one here, like the Categories page */}
      <div className="search-results__mobile-search">
        <SearchBar placeholder="Search products" onSearch={(term) => navigate(searchUrl(term))} />
      </div>

      <header className="search-results__header">
        <h1 className="search-results__title">
          {query ? (
            <>
              Results for <span className="search-results__query">“{query}”</span>
            </>
          ) : (
            "All products"
          )}
        </h1>
        <p className="search-results__count" role="status" aria-live="polite">
          {data
            ? `${total} ${total === 1 ? "product" : "products"}${
                activeCount > 0 && data.unfilteredTotal !== total ? ` · filtered from ${data.unfilteredTotal}` : ""
              }`
            : "Searching…"}
        </p>
        {data?.correctedQuery && (
          <p className="search-results__note">
            Including results for{" "}
            <Link to={searchUrl(data.correctedQuery)}>{data.correctedQuery}</Link>. We fixed a possible spelling mistake.
          </p>
        )}
        {data?.relaxed && !data.correctedQuery && total > 0 && (
          <p className="search-results__note">No product matches every word, so these match some of them.</p>
        )}
      </header>

      <div className="search-results__toolbar">
        <div className="search-results__filter-button">
          <FilterButton count={activeCount} onClick={() => setFiltersOpen(true)} />
        </div>
        <label className="search-results__sort">
          <span className="search-results__sort-label">Sort by</span>
          <select
            className="search-results__select"
            value={sort}
            onChange={(event) => update({ sort: event.target.value as SortKey })}
          >
            {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
              <option key={key} value={key}>
                {SORT_LABELS[key]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {chips.length > 0 && (
        <ul className="search-results__chips" role="list" aria-label="Applied filters">
          {chips.map((chip) => (
            <li key={chip.key}>
              <button type="button" className="filter-chip" onClick={chip.onRemove}>
                {chip.label}
                <X size={14} aria-hidden="true" />
                <span className="search-results__sr">Remove filter</span>
              </button>
            </li>
          ))}
          <li>
            <button type="button" className="search-results__clear" onClick={clearFilters}>
              Clear all
            </button>
          </li>
        </ul>
      )}

      <div className="search-results__layout">
        <aside className="search-results__sidebar" aria-label="Filters">
          {filterPanel}
        </aside>

        <section className="search-results__main" aria-busy={refreshing} aria-label="Search results">
          {status === "error" ? (
            <EmptyState
              icon={SearchX}
              title="We couldn’t load the results"
              actions={<Button onClick={retry}>Try again</Button>}
            >
              Check your connection and try again.
            </EmptyState>
          ) : loadingFirst ? (
            <ul className="search-results__skeleton" aria-hidden="true">
              {Array.from({ length: 8 }, (_, index) => (
                <li key={index} />
              ))}
            </ul>
          ) : data && total === 0 ? (
            <NoResults
              query={query}
              unfilteredTotal={data.unfilteredTotal}
              hasFilters={activeCount > 0}
              onClearFilters={clearFilters}
            />
          ) : data ? (
            <div className={refreshing ? "search-results__grid search-results__grid--busy" : "search-results__grid"}>
              <ProductGrid products={data.products} />
              {total > data.products.length && (
                <div className="search-results__more">
                  <Button
                    variant="secondary"
                    onClick={() => setShown({ key: paramsKey, count: limit + PAGE_SIZE })}
                  >
                    Show more ({total - data.products.length} left)
                  </Button>
                </div>
              )}
            </div>
          ) : null}
        </section>
      </div>

      <ModalDialog open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filters">
        {filterPanel}
        <Button fullWidth onClick={() => setFiltersOpen(false)}>
          Show {total} {total === 1 ? "product" : "products"}
        </Button>
      </ModalDialog>
    </div>
  );
}

export default SearchResults;
