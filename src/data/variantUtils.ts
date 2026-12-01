// All the variation logic in one place: plain functions, no React.
// The product page, the cart and the product list all use these, so they always agree.
import type { Product } from "../types/product";
import type { CartOption, CartVariantInfo } from "../types/cart";
import type {
  ProductVariant,
  VariantSelection,
  VariationConfig,
  VariationDefinition,
  VariationOption,
} from "../types/variation";

export const LOW_STOCK_LIMIT = 5;

export const optionLabel = (option: VariationOption) =>
  option.label ?? option.value;

export const findOption = (
  definition: VariationDefinition,
  value: string | undefined,
) =>
  value === undefined
    ? undefined
    : definition.options.find((o) => o.value === value);

/** True when the product has options the buyer must choose before buying. */
export function configHasVariants(
  config: VariationConfig | undefined,
): config is VariationConfig {
  return Boolean(
    config && config.variations.length > 0 && config.variants.length > 0,
  );
}

export function discountPercent(price: number, oldPrice?: number): number {
  if (oldPrice === undefined || !(oldPrice > price) || oldPrice <= 0) return 0;
  return Math.round((1 - price / oldPrice) * 100);
}

// ───────────────────────── matching ─────────────────────────

/** Variants that agree with every option picked so far. A partial selection is fine. */
export function matchingVariants(
  variants: ProductVariant[],
  selection: VariantSelection,
): ProductVariant[] {
  const picked = Object.entries(selection);
  return variants.filter((v) =>
    picked.every(([k, val]) => v.options[k] === val),
  );
}

export function missingVariations(
  definitions: VariationDefinition[],
  selection: VariantSelection,
): VariationDefinition[] {
  return definitions.filter((d) => !selection[d.key]);
}

/** The one variant that matches a COMPLETE selection, or undefined. */
export function findVariant(
  definitions: VariationDefinition[],
  variants: ProductVariant[],
  selection: VariantSelection,
): ProductVariant | undefined {
  if (missingVariations(definitions, selection).length > 0) return undefined;
  return variants.find((v) =>
    definitions.every((d) => v.options[d.key] === selection[d.key]),
  );
}

export function selectionFromVariant(
  variant: ProductVariant,
): VariantSelection {
  return { ...variant.options };
}

/** Chooses a variation for the buyer only when it has a single option on offer. */
export function autoSelect(
  definitions: VariationDefinition[],
  variants: ProductVariant[],
): VariantSelection {
  const selection: VariantSelection = {};
  for (const d of definitions) {
    const used = new Set(variants.map((v) => v.options[d.key]));
    if (used.size === 1) selection[d.key] = [...used][0];
  }
  return selection;
}

// ───────────────────────── option states ─────────────────────────

/**
 * available:    can be bought together with what is already picked
 * sold-out:     exists with what is picked, but every such variant is out of stock
 * incompatible: exists, but not together with what is picked (picking it resets the clash)
 * never:        no variant has this option at all
 */
export type OptionAvailability =
  | "available"
  | "sold-out"
  | "incompatible"
  | "never";

export function optionAvailability(
  variants: ProductVariant[],
  selection: VariantSelection,
  key: string,
  value: string,
): OptionAvailability {
  const others: VariantSelection = { ...selection };
  delete others[key];
  const pool = matchingVariants(variants, { ...others, [key]: value });
  if (pool.length > 0) {
    return pool.some((v) => v.stock > 0) ? "available" : "sold-out";
  }
  return matchingVariants(variants, { [key]: value }).length > 0
    ? "incompatible"
    : "never";
}

/**
 * Picks an option. Earlier variations keep priority: anything picked before that cannot be
 * bought together with the new option is cleared and reported, so the selection is never
 * a combination that does not exist.
 */
export function selectOption(
  definitions: VariationDefinition[],
  variants: ProductVariant[],
  selection: VariantSelection,
  key: string,
  value: string,
): { selection: VariantSelection; cleared: string[] } {
  if (matchingVariants(variants, { [key]: value }).length === 0) {
    return { selection, cleared: [] };
  }
  const next: VariantSelection = { [key]: value };
  const cleared: string[] = [];
  for (const d of definitions) {
    if (d.key === key) continue;
    const current = selection[d.key];
    if (current === undefined) continue;
    if (matchingVariants(variants, { ...next, [d.key]: current }).length > 0) {
      next[d.key] = current;
    } else {
      cleared.push(d.key);
    }
  }
  return { selection: next, cleared };
}

export function clearOption(
  selection: VariantSelection,
  key: string,
): VariantSelection {
  const next = { ...selection };
  delete next[key];
  return next;
}

// ───────────────────────── what the buyer is looking at ─────────────────────────

export type PurchaseStatus =
  | "select" // options still to choose
  | "unavailable" // that combination is not offered
  | "out-of-stock"
  | "low-stock"
  | "in-stock";

export interface PurchaseState {
  hasVariants: boolean;
  variant?: ProductVariant; // set once every option is chosen
  price: number; // the price, or the lowest price while options are open
  priceMax: number; // equals price unless a range
  oldPrice?: number;
  discount: number; // percent. While a range: the biggest discount in it
  stock: number;
  status: PurchaseStatus;
  missing: VariationDefinition[];
  sku?: string;
}

function stockStatus(stock: number): PurchaseStatus {
  if (stock <= 0) return "out-of-stock";
  return stock <= LOW_STOCK_LIMIT ? "low-stock" : "in-stock";
}

export function getPurchaseState(
  product: Product,
  config: VariationConfig | undefined,
  selection: VariantSelection,
): PurchaseState {
  if (!configHasVariants(config)) {
    return {
      hasVariants: false,
      price: product.price,
      priceMax: product.price,
      oldPrice:
        product.oldPrice !== undefined && product.oldPrice > product.price
          ? product.oldPrice
          : undefined,
      discount: discountPercent(product.price, product.oldPrice),
      stock: Math.max(0, product.stock),
      status: stockStatus(product.stock),
      missing: [],
      sku: product.sku,
    };
  }

  const { variations, variants } = config;
  const missing = missingVariations(variations, selection);
  const matches = matchingVariants(variants, selection);
  const variant = findVariant(variations, variants, selection);

  if (variant) {
    return {
      hasVariants: true,
      variant,
      price: variant.price,
      priceMax: variant.price,
      oldPrice:
        variant.oldPrice !== undefined && variant.oldPrice > variant.price
          ? variant.oldPrice
          : undefined,
      discount: discountPercent(variant.price, variant.oldPrice),
      stock: Math.max(0, variant.stock),
      status: stockStatus(variant.stock),
      missing,
      sku: variant.sku ?? product.sku,
    };
  }

  if (matches.length === 0) {
    return {
      hasVariants: true,
      price: product.price,
      priceMax: product.priceMax ?? product.price,
      discount: 0,
      stock: 0,
      status: "unavailable",
      missing,
      sku: product.sku,
    };
  }

  // Options still open: describe the range of what could be bought
  const prices = matches.map((m) => m.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const first = matches[0];
  const sameDeal = matches.every(
    (m) => m.price === first.price && m.oldPrice === first.oldPrice,
  );
  return {
    hasVariants: true,
    price: min,
    priceMax: max,
    oldPrice:
      sameDeal && first.oldPrice !== undefined && first.oldPrice > first.price
        ? first.oldPrice
        : undefined,
    discount: Math.max(
      ...matches.map((m) => discountPercent(m.price, m.oldPrice)),
    ),
    stock: matches.reduce((sum, m) => sum + Math.max(0, m.stock), 0),
    status: "select",
    missing,
    sku: product.sku,
  };
}

// ───────────────────────── pictures ─────────────────────────

/** Picture of one exact variant: its own first, otherwise the first option picture. */
export function variantImage(
  definitions: VariationDefinition[],
  variant: ProductVariant,
): string | undefined {
  if (variant.images?.[0]) return variant.images[0];
  for (const d of definitions) {
    const image = findOption(d, variant.options[d.key])?.image;
    if (image) return image;
  }
  return undefined;
}

/**
 * The picture the gallery should jump to for what is picked now, or undefined when nothing
 * picked has a picture (the gallery then stays where it is).
 */
export function selectionImage(
  definitions: VariationDefinition[],
  variants: ProductVariant[],
  selection: VariantSelection,
  lastChangedKey?: string | null,
): string | undefined {
  const variant = findVariant(definitions, variants, selection);
  if (variant?.images?.[0]) return variant.images[0];
  const keys = [
    ...(lastChangedKey ? [lastChangedKey] : []),
    ...definitions.map((d) => d.key),
  ];
  for (const key of keys) {
    const definition = definitions.find((d) => d.key === key);
    const image = definition
      ? findOption(definition, selection[key])?.image
      : undefined;
    if (image) return image;
  }
  return undefined;
}

/** Product pictures first, then the ones that belong to options or variants. No repeats. */
export function galleryImages(
  base: string[],
  config: VariationConfig | undefined,
): string[] {
  const all = [...base];
  if (configHasVariants(config)) {
    for (const d of config.variations) {
      for (const o of d.options) if (o.image) all.push(o.image);
    }
    for (const v of config.variants) if (v.images) all.push(...v.images);
  }
  return [...new Set(all.filter(Boolean))];
}

// ───────────────────────── cart bridge ─────────────────────────

export function variantOptions(
  definitions: VariationDefinition[],
  variant: ProductVariant,
): CartOption[] {
  return definitions.flatMap((d) => {
    const option = findOption(d, variant.options[d.key]);
    return option ? [{ label: d.label, value: optionLabel(option) }] : [];
  });
}

export function toCartVariant(
  definitions: VariationDefinition[],
  variant: ProductVariant,
): CartVariantInfo {
  return {
    id: variant.id,
    sku: variant.sku,
    price: variant.price,
    oldPrice: variant.oldPrice,
    stock: variant.stock,
    image: variantImage(definitions, variant),
    options: variantOptions(definitions, variant),
  };
}

export const describeOptions = (options: CartOption[] | undefined) =>
  (options ?? []).map((o) => `${o.label}: ${o.value}`).join(" · ");

// ───────────────────────── catalogue helpers ─────────────────────────

/** How many written reviews a product has, when the data does not say. Sample data only. */
export const sampleReviewCount = (sold: number, rating: number) =>
  rating > 0 ? Math.min(160, Math.max(20, Math.round(sold / 14))) : 0;

/**
 * Fills in what a list needs from the variant data: the lowest price, the highest price,
 * the total stock and the hasVariants flag. Also the defaults for SKU, status and review count.
 */
export function withListingDefaults(
  product: Product,
  config: VariationConfig | undefined,
): Product {
  const base: Product = {
    ...product,
    sku: product.sku ?? `FG-${product.id.toUpperCase()}`,
    status: product.status ?? "active",
    reviewCount:
      product.reviewCount ?? sampleReviewCount(product.sold, product.rating),
  };
  if (!configHasVariants(config)) return base;

  const { variants } = config;
  const inStock = variants.filter((v) => v.stock > 0);
  const pool = inStock.length > 0 ? inStock : variants;
  const cheapest = pool.reduce((a, b) => (b.price < a.price ? b : a));
  const highest = Math.max(...variants.map((v) => v.price));
  return {
    ...base,
    price: cheapest.price,
    oldPrice:
      cheapest.oldPrice !== undefined && cheapest.oldPrice > cheapest.price
        ? cheapest.oldPrice
        : undefined,
    priceMax: highest > cheapest.price ? highest : undefined,
    stock: variants.reduce((sum, v) => sum + Math.max(0, v.stock), 0),
    hasVariants: true,
  };
}

/** Human-readable problems with a product's variation data. Empty means it is sound. */
export function validateVariationConfig(
  productId: string,
  config: VariationConfig,
): string[] {
  const problems: string[] = [];
  const say = (text: string) => problems.push(`${productId}: ${text}`);
  const { variations, variants } = config;

  if (variations.length === 0) say("has variants but no variation definitions");
  if (variants.length === 0) say("has variation definitions but no variants");

  const keys = new Set<string>();
  for (const d of variations) {
    if (keys.has(d.key)) say(`duplicate variation key "${d.key}"`);
    keys.add(d.key);
    if (d.options.length === 0) say(`variation "${d.key}" has no options`);
    const values = new Set<string>();
    for (const o of d.options) {
      if (values.has(o.value)) say(`variation "${d.key}" repeats "${o.value}"`);
      values.add(o.value);
    }
  }

  const ids = new Set<string>();
  const combos = new Set<string>();
  for (const v of variants) {
    if (ids.has(v.id)) say(`duplicate variant id "${v.id}"`);
    ids.add(v.id);
    if (v.id.includes("::")) say(`variant id "${v.id}" must not contain "::"`);
    if (!Number.isInteger(v.stock) || v.stock < 0) say(`${v.id} has bad stock`);
    if (!Number.isFinite(v.price) || v.price < 0)
      say(`${v.id} has a bad price`);
    if (v.oldPrice !== undefined && !(v.oldPrice > v.price)) {
      say(`${v.id} oldPrice must be higher than price`);
    }
    const parts: string[] = [];
    for (const d of variations) {
      const value = v.options[d.key];
      if (value === undefined) say(`${v.id} is missing "${d.key}"`);
      else if (!d.options.some((o) => o.value === value)) {
        say(`${v.id} uses unknown ${d.key} "${value}"`);
      }
      parts.push(String(value));
    }
    for (const k of Object.keys(v.options)) {
      if (!keys.has(k)) say(`${v.id} uses unknown variation "${k}"`);
    }
    const combo = parts.join("|");
    if (combos.has(combo)) say(`two variants share the combination ${combo}`);
    combos.add(combo);
  }
  return problems;
}
