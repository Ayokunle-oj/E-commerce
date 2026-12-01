import { useCallback, useMemo, useState } from "react";
import type { Product } from "../../../types/product";
import type { VariantSelection, VariationConfig } from "../../../types/variation";
import {
  autoSelect,
  clearOption,
  configHasVariants,
  findOption,
  getPurchaseState,
  optionLabel,
  selectionFromVariant,
  selectionImage,
  selectOption,
  type PurchaseState,
} from "../../../data/variantUtils";

interface SelectionState {
  selection: VariantSelection;
  lastKey: string | null; // the variation changed most recently
  notice: string;
}

export interface VariantSelectionApi {
  config: VariationConfig | undefined; // only set when the product really has options
  selection: VariantSelection;
  notice: string;
  purchase: PurchaseState;
  focusImage: string | undefined; // picture the gallery should show, if any
  select: (key: string, value: string) => void;
  clear: (key: string) => void;
}

/**
 * Everything the product page needs to know about what the buyer has picked.
 * Works for a product with no options, one option or many.
 */
export function useVariantSelection(
  product: Product,
  rawConfig: VariationConfig | undefined,
  initialVariantId?: string,
): VariantSelectionApi {
  const config = configHasVariants(rawConfig) ? rawConfig : undefined;

  const [state, setState] = useState<SelectionState>(() => {
    if (!config) return { selection: {}, lastKey: null, notice: "" };
    const fromLink = initialVariantId
      ? config.variants.find((v) => v.id === initialVariantId)
      : undefined;
    return {
      selection: fromLink
        ? selectionFromVariant(fromLink)
        : autoSelect(config.variations, config.variants),
      lastKey: null,
      notice: "",
    };
  });

  const select = useCallback(
    (key: string, value: string) => {
      if (!config) return;
      setState((prev) => {
        if (prev.selection[key] === value) return prev;
        const result = selectOption(
          config.variations,
          config.variants,
          prev.selection,
          key,
          value,
        );
        let notice = "";
        if (result.cleared.length > 0) {
          const chosenDef = config.variations.find((d) => d.key === key);
          const chosen = chosenDef ? findOption(chosenDef, value) : undefined;
          const lost = result.cleared.flatMap((k) => {
            const def = config.variations.find((d) => d.key === k);
            const option = def ? findOption(def, prev.selection[k]) : undefined;
            return def && option ? [{ def, option }] : [];
          });
          const lostValues = lost.map((l) => optionLabel(l.option)).join(" and ");
          const lostLabels = lost.map((l) => l.def.label.toLowerCase()).join(" and ");
          notice = `${lostValues} is not offered with ${
            chosen ? optionLabel(chosen) : value
          }. Please choose ${lostLabels} again.`;
        }
        return { selection: result.selection, lastKey: key, notice };
      });
    },
    [config],
  );

  const clear = useCallback((key: string) => {
    setState((prev) => ({
      selection: clearOption(prev.selection, key),
      lastKey: prev.lastKey,
      notice: "",
    }));
  }, []);

  const purchase = useMemo(
    () => getPurchaseState(product, config, state.selection),
    [product, config, state.selection],
  );

  const focusImage = useMemo(
    () =>
      config
        ? selectionImage(config.variations, config.variants, state.selection, state.lastKey)
        : undefined,
    [config, state.selection, state.lastKey],
  );

  return {
    config,
    selection: state.selection,
    notice: state.notice,
    purchase,
    focusImage,
    select,
    clear,
  };
}
