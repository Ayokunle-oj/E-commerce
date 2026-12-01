import { useId, useState, type KeyboardEvent } from "react";
import type { FacetCount, SearchFilters as Filters } from "./types";
import { formatNaira } from "./format";
import "./searchFilters.css";

interface SearchFiltersProps {
  filters: Filters;
  categories: FacetCount[];
  brands: FacetCount[];
  priceRange: { min: number; max: number } | null;
  onChange: (patch: Partial<Filters>) => void;
}

const COLLAPSED_COUNT = 6;
const RATING_STEPS = [4, 3, 2];

// Options from the results, plus anything already selected, so a selected option can always be unticked
function withSelected(options: FacetCount[], selected: string[]): FacetCount[] {
  const known = new Set(options.map((option) => option.value));
  return [...options, ...selected.filter((value) => !known.has(value)).map((value) => ({ value, count: 0 }))];
}

function CheckGroup({
  legend,
  options,
  selected,
  onToggle,
}: {
  legend: string;
  options: FacetCount[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const all = withSelected(options, selected);
  if (all.length === 0) return null;
  const shown = expanded
    ? all
    : all.filter((option, index) => index < COLLAPSED_COUNT || selected.includes(option.value));

  return (
    <fieldset className="filters__group">
      <legend className="filters__legend">{legend}</legend>
      {shown.map((option) => (
        <label key={option.value} className="filters__check">
          <input
            type="checkbox"
            checked={selected.includes(option.value)}
            onChange={() => onToggle(option.value)}
          />
          <span className="filters__check-label">{option.value}</span>
          <span className="filters__count">{option.count}</span>
        </label>
      ))}
      {all.length > shown.length || expanded ? (
        <button
          type="button"
          className="filters__more"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? "Show less" : `Show all ${all.length}`}
        </button>
      ) : null}
    </fieldset>
  );
}

function parsePrice(text: string): number | undefined {
  const digits = text.replace(/[^\d]/g, "");
  return digits === "" ? undefined : Number(digits);
}

// Each box follows the address when ITS value changes from outside (Clear all, Back, a shared link).
// It is never remounted, so tabbing from Min to Max keeps focus and whatever is being typed.
function PriceFields({
  min,
  max,
  range,
  onCommit,
}: {
  min?: number;
  max?: number;
  range: { min: number; max: number } | null;
  onCommit: (patch: Pick<Filters, "minPrice" | "maxPrice">) => void;
}) {
  const id = useId();
  const [low, setLow] = useState(min?.toString() ?? "");
  const [high, setHigh] = useState(max?.toString() ?? "");
  const [seen, setSeen] = useState({ min, max });
  if (seen.min !== min || seen.max !== max) {
    if (seen.min !== min) setLow(min?.toString() ?? "");
    if (seen.max !== max) setHigh(max?.toString() ?? "");
    setSeen({ min, max });
  }

  function commit() {
    let a = parsePrice(low);
    let b = parsePrice(high);
    if (a !== undefined && b !== undefined && a > b) [a, b] = [b, a];
    if (a === min && b === max) return;
    onCommit({ minPrice: a, maxPrice: b });
  }
  const onEnter = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commit();
    }
  };

  return (
    <fieldset className="filters__group">
      <legend className="filters__legend">Price (₦)</legend>
      <div className="filters__price">
        <label htmlFor={`${id}-min`} className="filters__sr">
          Minimum price
        </label>
        <input
          id={`${id}-min`}
          className="filters__input"
          inputMode="numeric"
          autoComplete="off"
          placeholder={range ? formatNaira(range.min) : "Min"}
          value={low}
          onChange={(event) => setLow(event.target.value)}
          onBlur={commit}
          onKeyDown={onEnter}
        />
        <span aria-hidden="true">–</span>
        <label htmlFor={`${id}-max`} className="filters__sr">
          Maximum price
        </label>
        <input
          id={`${id}-max`}
          className="filters__input"
          inputMode="numeric"
          autoComplete="off"
          placeholder={range ? formatNaira(range.max) : "Max"}
          value={high}
          onChange={(event) => setHigh(event.target.value)}
          onBlur={commit}
          onKeyDown={onEnter}
        />
      </div>
    </fieldset>
  );
}

export function SearchFilters({ filters, categories, brands, priceRange, onChange }: SearchFiltersProps) {
  const ratingName = useId();
  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

  return (
    <div className="filters">
      <CheckGroup
        legend="Category"
        options={categories}
        selected={filters.categories}
        onToggle={(value) => onChange({ categories: toggle(filters.categories, value) })}
      />
      <CheckGroup
        legend="Brand"
        options={brands}
        selected={filters.brands}
        onToggle={(value) => onChange({ brands: toggle(filters.brands, value) })}
      />
      <PriceFields
        min={filters.minPrice}
        max={filters.maxPrice}
        range={priceRange}
        onCommit={onChange}
      />

      <fieldset className="filters__group">
        <legend className="filters__legend">Rating</legend>
        <label className="filters__check">
          <input
            type="radio"
            name={ratingName}
            checked={filters.minRating === undefined}
            onChange={() => onChange({ minRating: undefined })}
          />
          <span className="filters__check-label">Any rating</span>
        </label>
        {RATING_STEPS.map((step) => (
          <label key={step} className="filters__check">
            <input
              type="radio"
              name={ratingName}
              checked={filters.minRating === step}
              onChange={() => onChange({ minRating: step })}
            />
            <span className="filters__check-label">
              {step}
              <span aria-hidden="true">★</span> &amp; up
            </span>
          </label>
        ))}
      </fieldset>

      <fieldset className="filters__group">
        <legend className="filters__legend">Availability and deals</legend>
        <label className="filters__check">
          <input
            type="checkbox"
            checked={filters.inStock}
            onChange={(event) => onChange({ inStock: event.target.checked })}
          />
          <span className="filters__check-label">In stock only</span>
        </label>
        <label className="filters__check">
          <input
            type="checkbox"
            checked={filters.onSale}
            onChange={(event) => onChange({ onSale: event.target.checked })}
          />
          <span className="filters__check-label">On sale (price drop)</span>
        </label>
      </fieldset>
    </div>
  );
}
