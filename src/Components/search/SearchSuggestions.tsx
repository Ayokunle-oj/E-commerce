import { useEffect, useState } from "react";
import { ImageOff, Search, SearchX, Tag, TrendingUp } from "lucide-react";
import type { Product } from "../../types/product";
import type { IndexedItem, PanelSection } from "./panelModel";
import type { ResourceStatus } from "./useAsyncResource";
import { formatNaira } from "./format";
import { SearchHistory } from "./SearchHistory";
import "./SearchSuggestions.css";

interface SearchSuggestionsProps {
  id: string;
  sections: PanelSection[];
  activeIndex: number;
  query: string;
  status: ResourceStatus;
  nothingFound: boolean;
  onSelect: (item: IndexedItem) => void;
  onRemoveHistory: (text: string) => void;
  onClearHistory: () => void;
  onRetry: () => void;
}

function Thumb({ product }: { product: Product }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="search-row__thumb">
      {product.image && !failed ? (
        <img
          src={product.image}
          alt=""
          width={40}
          height={40}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <ImageOff size={18} aria-hidden="true" />
      )}
    </span>
  );
}

// Typed part in normal weight, the rest in bold: "wire|less earbuds"
function TermText({ text, matchLength }: { text: string; matchLength: number }) {
  return (
    <span className="search-row__text">
      {matchLength > 0 && <span className="search-row__typed">{text.slice(0, matchLength)}</span>}
      <strong>{text.slice(matchLength)}</strong>
    </span>
  );
}

export function SearchSuggestions({
  id,
  sections,
  activeIndex,
  query,
  status,
  nothingFound,
  onSelect,
  onRemoveHistory,
  onClearHistory,
  onRetry,
}: SearchSuggestionsProps) {
  const optionId = (index: number) => `${id}-${index}`;

  // Keep the arrow-key highlight visible inside the scrolling panel.
  useEffect(() => {
    if (activeIndex < 0) return;
    document.getElementById(`${id}-${activeIndex}`)?.scrollIntoView({ block: "nearest" });
  }, [id, activeIndex]);

  function optionProps(item: IndexedItem) {
    const active = item.index === activeIndex;
    return {
      id: optionId(item.index),
      role: "option" as const,
      "aria-selected": active,
      className: `search-row${active ? " search-row--active" : ""}`,
      onClick: () => onSelect(item),
    };
  }

  return (
    <div
      id={id}
      role="listbox"
      aria-label="Search suggestions"
      className="search-panel"
      // Keep focus in the input while the panel is pressed, so tapping a row does not close it first.
      onMouseDown={(event) => event.preventDefault()}
    >
      {status === "error" && (
        <div className="search-panel__notice" role="alert">
          <span>Couldn’t load suggestions.</span>
          <button type="button" className="search-panel__link" onClick={onRetry}>
            Try again
          </button>
        </div>
      )}

      {sections.map((section) => {
        if (section.key === "history") {
          return (
            <SearchHistory
              key={section.key}
              title={section.title ?? "Recent searches"}
              items={section.items}
              optionId={optionId}
              activeIndex={activeIndex}
              onSelect={onSelect}
              onRemove={onRemoveHistory}
              onClearAll={onClearHistory}
            />
          );
        }
        if (section.key === "submit") return null; // drawn last, below the notice
        return (
          <div
            key={section.key}
            className="search-panel__section"
            role="group"
            aria-label={section.title ?? "Suggestions"}
          >
            {section.title && (
              <div className="search-panel__heading">
                <span className="search-panel__title">{section.title}</span>
              </div>
            )}
            <div
              className={
                section.key === "categories" || section.key === "brands"
                  ? "search-panel__chips"
                  : "search-panel__rows"
              }
            >
              {section.items.map((item) => {
                switch (item.kind) {
                  case "trending":
                    return (
                      <div key={item.text} {...optionProps(item)}>
                        <TrendingUp size={16} aria-hidden="true" className="search-row__icon" />
                        <span className="search-row__text">{item.text}</span>
                      </div>
                    );
                  case "term":
                    return (
                      <div key={item.text} {...optionProps(item)}>
                        <Search size={16} aria-hidden="true" className="search-row__icon" />
                        <TermText text={item.text} matchLength={item.matchLength} />
                      </div>
                    );
                  case "category":
                  case "brand":
                    return (
                      <div
                        key={`${item.kind}-${item.name}`}
                        {...optionProps(item)}
                        className={`search-chip search-chip--link${item.index === activeIndex ? " search-chip--active" : ""}`}
                      >
                        <span className="search-chip__label">
                          <Tag size={14} aria-hidden="true" />
                          {item.name}
                        </span>
                      </div>
                    );
                  case "product":
                    return (
                      <div key={item.product.id} {...optionProps(item)}>
                        <Thumb product={item.product} />
                        <span className="search-row__info">
                          <span className="search-row__name">{item.product.name}</span>
                          <span className="search-row__price">
                            {formatNaira(item.product.price)}
                            {item.product.stock <= 0 && (
                              <span className="search-row__soldout"> · Sold out</span>
                            )}
                          </span>
                        </span>
                      </div>
                    );
                  default:
                    return null;
                }
              })}
            </div>
          </div>
        );
      })}

      {status === "loading" && query !== "" && sections.every((s) => s.key === "submit" || s.key === "history") && (
        <p className="search-panel__notice" role="status">
          Searching…
        </p>
      )}

      {nothingFound && status !== "loading" && (
        <p className="search-panel__empty">
          <SearchX size={18} aria-hidden="true" />
          <span>
            No quick matches for “{query}”. Search to see everything we have, or try another word.
          </span>
        </p>
      )}

      {sections
        .filter((section) => section.key === "submit")
        .flatMap((section) => section.items)
        .map((item) =>
          item.kind === "submit" ? (
            <div key="submit" {...optionProps(item)} className={`search-row search-row--submit${item.index === activeIndex ? " search-row--active" : ""}`}>
              <Search size={16} aria-hidden="true" className="search-row__icon" />
              <span className="search-row__text">
                Search for <strong>“{item.text}”</strong>
              </span>
            </div>
          ) : null,
        )}
    </div>
  );
}
