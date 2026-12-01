import { Clock, X } from "lucide-react";
import type { IndexedItem } from "./panelModel";

interface SearchHistoryProps {
  title: string;
  items: IndexedItem[]; // only "history" items
  optionId: (index: number) => string;
  activeIndex: number;
  onSelect: (item: IndexedItem) => void;
  onRemove: (text: string) => void;
  onClearAll: () => void;
}

/** "Recent searches" as chips: tap one to search again, x to forget it, "Clear all" to forget all. */
export function SearchHistory({
  title,
  items,
  optionId,
  activeIndex,
  onSelect,
  onRemove,
  onClearAll,
}: SearchHistoryProps) {
  return (
    <div className="search-panel__section" role="group" aria-label={title}>
      <div className="search-panel__heading">
        <span className="search-panel__title">{title}</span>
        <button type="button" className="search-panel__link" onClick={onClearAll}>
          Clear all
        </button>
      </div>
      <div className="search-panel__chips">
        {items.map((item) =>
          item.kind === "history" ? (
            <span
              key={item.text}
              className={`search-chip${item.index === activeIndex ? " search-chip--active" : ""}`}
            >
              <span
                id={optionId(item.index)}
                role="option"
                aria-selected={item.index === activeIndex}
                className="search-chip__label"
                onClick={() => onSelect(item)}
              >
                <Clock size={14} aria-hidden="true" />
                {item.text}
              </span>
              <button
                type="button"
                className="search-chip__remove"
                tabIndex={-1}
                aria-label={`Remove ${item.text} from recent searches`}
                onClick={() => onRemove(item.text)}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </span>
          ) : null,
        )}
      </div>
    </div>
  );
}
