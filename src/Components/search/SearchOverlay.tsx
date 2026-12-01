import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, SlidersHorizontal, X } from "lucide-react";
import { buildPanel, type IndexedItem } from "./panelModel";
import {
  categoryUrl,
  countActiveFilters,
  MAX_QUERY_LENGTH,
  parseSearchParams,
  SEARCH_PATH,
  searchUrl,
} from "./searchParams";
import { EMPTY_FILTERS, type SearchFilters } from "./types";
import { Filter } from "../filter/Filter";
import { useSearch } from "./useSearch";
import { useSearchHistory } from "./useSearchHistory";
import { SearchSuggestions } from "./SearchSuggestions";
import "./SearchOverlay.css";

interface SearchOverlayProps {
  initialValue: string;
  placeholder: string;
  onClose: () => void; // close and give focus back
  onSearch: (term: string, filters: SearchFilters) => void; // filters chosen with the filter button
}

/**
 * The full-screen search page (like Temu): covers the whole screen with a back arrow, the
 * input, and below it recent searches / trending / live suggestions. It is drawn on document.body
 * so no sticky header can clip it. It shrinks to the space above the phone keyboard.
 */
export function SearchOverlay({
  initialValue,
  placeholder,
  onClose,
  onSearch,
}: SearchOverlayProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(initialValue);
  const [activeIndex, setActiveIndex] = useState(-1);
  // On the results page the filters already in the address are the starting point.
  const [filters, setFilters] = useState<SearchFilters>(() =>
    pathname === SEARCH_PATH
      ? parseSearchParams(params).filters
      : EMPTY_FILTERS,
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterCount = countActiveFilters(filters);
  const [view, setView] = useState(() => ({
    top: window.visualViewport?.offsetTop ?? 0,
    height: window.visualViewport?.height ?? window.innerHeight,
  }));

  const history = useSearchHistory();
  const query = value.trim().replace(/\s+/g, " ");
  const { status, discover, suggest, retry } = useSearch(value, true);
  const panel = useMemo(
    () => buildPanel({ query, history: history.items, discover, suggest }),
    [query, history.items, discover, suggest],
  );

  // Track the part of the screen the keyboard is not covering, so the input and the list stay visible.
  useEffect(() => {
    const viewport = window.visualViewport;
    const update = () =>
      setView({
        top: viewport?.offsetTop ?? 0,
        height: viewport?.height ?? window.innerHeight,
      });
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // The page behind must not scroll while this one is open.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  function submit(term: string) {
    const text = term.trim().replace(/\s+/g, " ");
    // With filters chosen, an empty box is allowed: it shows every product that matches them.
    if (!text && filterCount === 0) return;
    if (text) history.add(text);
    onSearch(text, filters);
  }

  function choose(item: IndexedItem) {
    switch (item.kind) {
      case "history":
      case "trending":
      case "term":
      case "submit":
        submit(item.text);
        break;
      case "category":
        onClose();
        navigate(categoryUrl(item.name));
        break;
      case "brand":
        onClose();
        navigate(searchUrl("", { brands: [item.name] }));
        break;
      case "product":
        onClose();
        navigate(`/product/${item.product.id}`);
        break;
    }
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setValue(event.target.value.slice(0, MAX_QUERY_LENGTH));
    setActiveIndex(-1);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const count = panel.items.length;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((index) => (count === 0 ? -1 : (index + 1) % count));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((index) =>
          count === 0 ? -1 : index <= 0 ? count - 1 : index - 1,
        );
        break;
      case "Enter": {
        const item = panel.items[activeIndex];
        if (item) {
          event.preventDefault();
          choose(item);
        }
        break;
      }
      case "Delete": {
        // Shift+Delete forgets the highlighted recent search (the usual browser shortcut).
        const item = panel.items[activeIndex];
        if (event.shiftKey && item?.kind === "history") {
          event.preventDefault();
          history.remove(item.text);
          setActiveIndex(-1);
        }
        break;
      }
    }
  }

  const listId = "search-overlay-list";
  const activeId = activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined;

  return createPortal(
    <div
      className="search-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      style={{ top: view.top, height: view.height }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
        }
      }}
    >
      <div className="search-overlay__top">
        <button
          type="button"
          className="search-overlay__back"
          aria-label="Close search"
          onClick={onClose}
        >
          <ArrowLeft size={22} aria-hidden="true" />
        </button>
        <form
          className="search-bar__form search-overlay__form"
          role="search"
          onSubmit={(event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            submit(value);
          }}
        >
          <input
            ref={inputRef}
            className={`search-bar__input${value ? " search-bar__input--clearable" : ""}`}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            autoFocus
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label={placeholder}
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={activeId}
          />
          {value && (
            <button
              type="button"
              className="search-bar__clear"
              aria-label="Clear search"
              onClick={() => {
                setValue("");
                setActiveIndex(-1);
                inputRef.current?.focus();
              }}
            >
              <X size={18} aria-hidden="true" />
            </button>
          )}
          {/* In here the search button becomes the filter button. Enter (or the keyboard's
              search key) still runs the search. */}
          <button
            type="button"
            className="search-bar__submit"
            aria-label={
              filterCount > 0 ? `Filters, ${filterCount} applied` : "Filters"
            }
            aria-haspopup="dialog"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen(true)}
          >
            <SlidersHorizontal size={20} aria-hidden="true" />
            {filterCount > 0 && (
              <span className="filter__badge" aria-hidden="true">
                {filterCount}
              </span>
            )}
          </button>
        </form>
      </div>

      <SearchSuggestions
        id={listId}
        sections={panel.sections}
        activeIndex={activeIndex}
        query={query}
        status={status}
        nothingFound={panel.nothingFound}
        onSelect={choose}
        onRemoveHistory={history.remove}
        onClearHistory={history.clear}
        onRetry={retry}
      />

      <Filter
        open={filtersOpen}
        query={query}
        filters={filters}
        onChange={setFilters}
        onClose={() => {
          setFiltersOpen(false);
          inputRef.current?.focus();
        }}
        onApply={() => {
          setFiltersOpen(false);
          submit(value);
        }}
      />
    </div>,
    document.body,
  );
}
