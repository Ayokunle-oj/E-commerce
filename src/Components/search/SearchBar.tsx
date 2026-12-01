import { useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { countActiveFilters, SEARCH_PATH, searchUrl } from "./searchParams";
import { SearchOverlay } from "./SearchOverlay";
import "./SearchBar.css";

export interface SearchBarProps {
  onSearch: (term: string) => void; // called with the text to search for (Enter, a recent search, a suggestion)
  initialValue?: string;
  placeholder?: string;
  autoFocus?: boolean; // open the full-screen search straight away
}

/**
 * The search box you see in the header. Tapping it opens SearchOverlay, a full-screen search
 * page. This component does not search by itself: it shows the current query and opens the
 * overlay. Searching lives in SearchOverlay and the search service.
 */
export function SearchBar({
  onSearch,
  initialValue,
  placeholder = "Search Quikit",
  autoFocus = false,
}: SearchBarProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const triggerRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(autoFocus);

  // On the results page the box shows the query in the address, even after back/forward or a
  // "Did you mean" link. Elsewhere it keeps the last search.
  const urlQuery = pathname === SEARCH_PATH ? (params.get("q") ?? "") : null;
  const [value, setValue] = useState(initialValue ?? urlQuery ?? "");
  const [syncedUrlQuery, setSyncedUrlQuery] = useState(urlQuery);
  if (urlQuery !== syncedUrlQuery) {
    setSyncedUrlQuery(urlQuery);
    if (urlQuery !== null) setValue(urlQuery);
  }

  function close() {
    setOpen(false);
    // Put focus back on the header box. It opens on click, not on focus, so this does not reopen it.
    requestAnimationFrame(() => triggerRef.current?.focus());
  }

  return (
    <div className="search-bar">
      <input
        ref={triggerRef}
        className="search-bar__input search-bar__trigger"
        type="text"
        readOnly
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        onKeyDown={(event) => {
          if (
            event.key === "Enter" ||
            event.key === " " ||
            event.key === "ArrowDown"
          ) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      />
      <button
        className="search-bar__submit"
        type="button"
        aria-label="Open search"
        tabIndex={-1}
        onClick={() => setOpen(true)}
      >
        <Search size={20} aria-hidden="true" />
      </button>

      {open && (
        <SearchOverlay
          initialValue={value}
          placeholder={placeholder}
          onClose={close}
          onSearch={(term, filters) => {
            setValue(term);
            setOpen(false);
            // Filters chosen in the search page: open the results with them applied.
            // No filters: behave exactly as before and let the page decide.
            if (countActiveFilters(filters) > 0)
              navigate(searchUrl(term, filters));
            else onSearch(term);
          }}
        />
      )}
    </div>
  );
}
