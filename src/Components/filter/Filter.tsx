import { useEffect, useId, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { SearchFilters } from "../search/SearchFilters";
import { useSearchResults } from "../search/useSearchResults";
import { countActiveFilters } from "../search/searchParams";
import {
  EMPTY_FILTERS,
  type SearchFilters as Filters,
} from "../search/types";
import "./filter.css";

interface FilterProps {
  open: boolean;
  /** The text typed in the search box. Filters are counted against this search. */
  query: string;
  filters: Filters;
  onChange: (filters: Filters) => void;
  onClose: () => void; // close the sheet and keep the chosen filters
  onApply: () => void; // run the search with the chosen filters
}

/**
 * The filter sheet. A bottom sheet on phones, a centred card from 640px up.
 * It reuses SearchFilters for the controls, and asks the search service for the
 * options (categories, brands, price range) and the live product count, so the
 * button always says how many products you will get.
 */
export function Filter({ open, ...rest }: FilterProps) {
  // Mounted only while open, so no search is made until the sheet is used.
  return open ? <FilterSheet {...rest} /> : null;
}

function FilterSheet({
  query,
  filters,
  onChange,
  onClose,
  onApply,
}: Omit<FilterProps, "open">) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  // limit: 1 because only the counts and the options are needed, not the products
  const request = useMemo(
    () => ({ query, filters, sort: "relevance" as const, limit: 1 }),
    [query, filters],
  );
  const { data, status, retry } = useSearchResults(request);

  const activeCount = countActiveFilters(filters);
  const total = data?.total;

  // Focus the close button once, when the sheet opens
  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  // Escape closes only this sheet, not the search page under it. The latest onClose is kept
  // in a ref so the listener is added once and focus is never pulled back while typing.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, []);

  const patch = (change: Partial<Filters>) => onChange({ ...filters, ...change });

  const applyLabel =
    status === "error"
      ? "Show results"
      : total === undefined
        ? "Show results"
        : total === 0
          ? "No products found"
          : `Show ${total} ${total === 1 ? "product" : "products"}`;

  return createPortal(
    <div
      className="filter"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="filter__sheet">
        <header className="filter__header">
          <h2 id={titleId} className="filter__title">
            Filters
            {activeCount > 0 && (
              <span className="filter__count">{activeCount}</span>
            )}
          </h2>
          <button
            ref={closeRef}
            type="button"
            className="filter__close"
            aria-label="Close filters"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className="filter__body" aria-busy={status === "loading"}>
          {status === "error" && !data ? (
            <div className="filter__error" role="alert">
              <p>We couldn’t load the filters.</p>
              <button type="button" className="filter__link" onClick={retry}>
                Try again
              </button>
            </div>
          ) : data ? (
            <SearchFilters
              filters={filters}
              categories={data.categories}
              brands={data.brands}
              priceRange={data.priceRange}
              onChange={patch}
            />
          ) : (
            <p className="filter__loading" role="status">
              Loading filters…
            </p>
          )}
        </div>

        <footer className="filter__footer">
          <button
            type="button"
            className="filter__clear"
            disabled={activeCount === 0}
            onClick={() => onChange(EMPTY_FILTERS)}
          >
            Clear all
          </button>
          <button
            type="button"
            className="filter__apply"
            disabled={total === 0}
            onClick={onApply}
          >
            {applyLabel}
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
