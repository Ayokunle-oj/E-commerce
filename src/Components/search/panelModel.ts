// Decides WHAT the dropdown under the search box contains, as plain data. No React here.
// Every selectable row gets a flat `index`, which is what the arrow keys move through.
import type { Product } from "../../types/product";
import type { DiscoveryResponse, SuggestResponse } from "./types";

export const HISTORY_SHOWN = 6;

export type PanelItem =
  | { kind: "history"; text: string }
  | { kind: "trending"; text: string }
  | { kind: "term"; text: string; matchLength: number }
  | { kind: "category"; name: string }
  | { kind: "brand"; name: string }
  | { kind: "product"; product: Product }
  | { kind: "submit"; text: string };

export type IndexedItem = PanelItem & { index: number };

export interface PanelSection {
  key: "history" | "trending" | "categories" | "products" | "terms" | "brands" | "submit";
  title?: string;
  items: IndexedItem[];
}

export interface PanelInput {
  query: string; // what is typed, trimmed
  history: readonly string[];
  discover?: DiscoveryResponse;
  suggest?: SuggestResponse;
}

export interface Panel {
  sections: PanelSection[];
  items: IndexedItem[];
  /** Typed text with nothing found: the panel shows a friendly line above the search row. */
  nothingFound: boolean;
}

export function buildPanel({ query, history, discover, suggest }: PanelInput): Panel {
  const raw: { key: PanelSection["key"]; title?: string; items: PanelItem[] }[] = [];
  let nothingFound = false;

  if (query === "") {
    raw.push({
      key: "history",
      title: "Recent searches",
      items: history.slice(0, HISTORY_SHOWN).map((text) => ({ kind: "history", text })),
    });
    if (discover) {
      raw.push({
        key: "trending",
        title: "Trending searches",
        items: discover.trending.map((text) => ({ kind: "trending", text })),
      });
      raw.push({
        key: "categories",
        title: "Popular categories",
        items: discover.categories.map((name) => ({ kind: "category", name })),
      });
      raw.push({
        key: "products",
        title: "Suggested for you",
        items: discover.products.map((product) => ({ kind: "product", product })),
      });
    }
  } else {
    if (suggest) {
      raw.push({
        key: "terms",
        items: suggest.terms.map((term) => ({ kind: "term", ...term })),
      });
      raw.push({
        key: "categories",
        title: "Categories",
        items: suggest.categories.map((name) => ({ kind: "category", name })),
      });
      raw.push({
        key: "brands",
        title: "Brands",
        items: suggest.brands.map((name) => ({ kind: "brand", name })),
      });
      raw.push({
        key: "products",
        title: "Products",
        items: suggest.products.map((product) => ({ kind: "product", product })),
      });
      nothingFound =
        suggest.terms.length + suggest.categories.length + suggest.brands.length + suggest.products.length === 0;
    }
    // Always last, always there: Enter or a tap runs the full search for exactly what was typed.
    raw.push({ key: "submit", items: [{ kind: "submit", text: query }] });
  }

  let index = 0;
  const sections: PanelSection[] = raw
    .filter((section) => section.items.length > 0)
    .map((section) => ({
      ...section,
      items: section.items.map((item) => ({ ...item, index: index++ }) as IndexedItem),
    }));
  return { sections, items: sections.flatMap((section) => section.items), nothingFound };
}
