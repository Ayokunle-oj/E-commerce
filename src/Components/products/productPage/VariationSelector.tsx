import { useId, type ReactNode } from "react";
import type {
  ProductVariant,
  VariantSelection,
  VariationDefinition,
  VariationOption,
} from "../../../types/variation";
import {
  findOption,
  matchingVariants,
  optionAvailability,
  optionLabel,
  type OptionAvailability,
} from "../../../data/variantUtils";
import { formatNaira } from "../../../Pages/cart/cartUtils";
import { variationGroupId } from "./variationIds";
import "./variationSelector.css";

interface VariationSelectorProps {
  definitions: VariationDefinition[];
  variants: ProductVariant[];
  selection: VariantSelection;
  onSelect: (key: string, value: string) => void;
  onClear: (key: string) => void;
  /** Keys that still need a choice AND should say so (after a failed add to cart). */
  errorKeys: string[];
  /** A polite sentence about what the last click changed, e.g. a choice that was reset. */
  notice: string;
  /** Shown beside the Size title, e.g. the size guide button. */
  sizeAction?: ReactNode;
}

function availabilityText(a: OptionAvailability): string {
  if (a === "sold-out") return "out of stock";
  if (a === "incompatible") return "not offered with your other choices";
  if (a === "never") return "not available";
  return "";
}

interface OptionView {
  option: VariationOption;
  availability: OptionAvailability;
  fromPrice?: number;
}

function VariationSelector({
  definitions,
  variants,
  selection,
  onSelect,
  onClear,
  errorKeys,
  notice,
  sizeAction,
}: VariationSelectorProps) {
  const uid = useId();

  return (
    <div className="variation-selector">
      {definitions.map((definition) => {
        const chosen = findOption(definition, selection[definition.key]);
        const labelId = `${uid}-${definition.key}-label`;
        const error = errorKeys.includes(definition.key);

        const views: OptionView[] = definition.options.map((option) => {
          const others = { ...selection };
          delete others[definition.key];
          const pool = matchingVariants(variants, {
            ...others,
            [definition.key]: option.value,
          });
          return {
            option,
            availability: optionAvailability(
              variants,
              selection,
              definition.key,
              option.value,
            ),
            fromPrice: pool.length
              ? Math.min(...pool.map((v) => v.price))
              : undefined,
          };
        });
        // Prices on the cards only help when they differ between the options
        const pricesDiffer =
          new Set(views.map((v) => v.fromPrice).filter((p) => p !== undefined))
            .size > 1;

        return (
          <div
            className={`variation-group${error ? " variation-group--error" : ""}`}
            id={variationGroupId(definition.key)}
            key={definition.key}
            tabIndex={-1}
          >
            <p className="variation-group__title" id={labelId}>
              {chosen ? (
                <>
                  {definition.label}:{" "}
                  <span className="variation-group__chosen">
                    {optionLabel(chosen)}
                  </span>
                </>
              ) : (
                `Select ${definition.label}`
              )}
            </p>
            {definition.key === "size" && sizeAction}

            {definition.display === "dropdown" ? (
              <div className="variation-select">
                <select
                  className="variation-select__control"
                  aria-labelledby={labelId}
                  aria-invalid={error || undefined}
                  value={selection[definition.key] ?? ""}
                  onChange={(e) =>
                    e.target.value
                      ? onSelect(definition.key, e.target.value)
                      : onClear(definition.key)
                  }
                >
                  <option value="">
                    Select {definition.label.toLowerCase()}
                  </option>
                  {views.map(({ option, availability }) => (
                    <option
                      key={option.value}
                      value={option.value}
                      disabled={availability === "never"}
                    >
                      {optionLabel(option)}
                      {availability === "sold-out" ? " (out of stock)" : ""}
                      {availability === "never" ? " (not available)" : ""}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div
                className={`variation-options variation-options--${definition.display}`}
                role="radiogroup"
                aria-labelledby={labelId}
              >
                {views.map(({ option, availability, fromPrice }) => {
                  const label = optionLabel(option);
                  const note = availabilityText(availability);
                  return (
                    <label
                      className={`variation-option variation-option--${definition.display} variation-option--${availability}`}
                      key={option.value}
                      title={note ? `${label} (${note})` : label}
                    >
                      <input
                        className="variation-option__input"
                        type="radio"
                        name={`${uid}-${definition.key}`}
                        value={option.value}
                        checked={selection[definition.key] === option.value}
                        disabled={availability === "never"}
                        aria-label={note ? `${label}, ${note}` : label}
                        onChange={() => onSelect(definition.key, option.value)}
                      />
                      {definition.display === "swatches" ? (
                        <span className="variation-option__face">
                          <span
                            className="variation-option__colour"
                            style={{
                              background: option.swatch ?? "transparent",
                            }}
                          />
                        </span>
                      ) : (
                        <span className="variation-option__face">
                          <span className="variation-option__label">
                            {label}
                          </span>
                          {definition.display === "cards" && option.hint && (
                            <span className="variation-option__hint">
                              {option.hint}
                            </span>
                          )}
                          {definition.display === "cards" &&
                            pricesDiffer &&
                            fromPrice !== undefined && (
                              <span className="variation-option__price">
                                {formatNaira(fromPrice)}
                              </span>
                            )}
                          {definition.display === "cards" &&
                            availability === "sold-out" && (
                              <span className="variation-option__tag">
                                Out of stock
                              </span>
                            )}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            )}

            {error && (
              <p className="variation-group__error" role="alert">
                Please select {definition.label.toLowerCase()}.
              </p>
            )}
          </div>
        );
      })}

      <p
        className="variation-selector__notice"
        role="status"
        aria-live="polite"
      >
        {notice}
      </p>
    </div>
  );
}

export default VariationSelector;
