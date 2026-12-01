// The local search engine. Pure TypeScript: no React, no browser APIs, so it can be tested in
// Node and swapped for an API later (see SearchService in types.ts).
//
// How a search works:
//   1. The catalogue is indexed ONCE: every word of every searchable field is stored in an
//      inverted index (word -> which products, in which field).
//   2. Each query word is resolved to the index words it can mean: itself, words it is the
//      start of ("head" -> headphone), synonyms, and, only if nothing else matched, close
//      spellings ("headfone" -> headphone).
//   3. Products are scored by which field matched (name > brand > category > tags > specs >
//      description) and how it matched (exact > prefix > synonym > spelling fix).
//   4. Filters and sorting run on that scored list. Matches are cached per query, so changing
//      a filter or the sort never re-runs the matching.
import type { Product } from "../../types/product";
import { getExtras } from "../../data/productExtras";
import {
  editDistance,
  lowerBound,
  normalize,
  queryTokens,
  stem,
  tokenize,
} from "./text";
import type {
  DiscoveryResponse,
  FacetCount,
  NoResultsHelp,
  SearchFilters,
  SearchRequest,
  SearchResponse,
  SortKey,
  SuggestResponse,
} from "./types";

/** How much a match in each field is worth. Order here is the order of importance. */
const FIELD_WEIGHTS = {
  name: 10,
  brand: 6,
  category: 5,
  tags: 4,
  specs: 2,
  description: 1.5,
} as const;
type Field = keyof typeof FIELD_WEIGHTS;
const FIELDS = Object.keys(FIELD_WEIGHTS) as Field[];

/** How much each kind of word match is worth, as a share of the field weight. */
const MATCH_FACTOR = { exact: 1, prefix: 0.85, synonym: 0.7, fuzzy: 0.6 } as const;
type MatchKind = keyof typeof MATCH_FACTOR;

// Bonuses for the whole query lining up with the name, brand or category.
const BONUS = { exactName: 100, nameStarts: 25, nameContains: 12, exactBrand: 20, exactCategory: 8 };

const MAX_PREFIX_TERMS = 30;
const CACHE_SIZE = 60;

interface Candidate {
  term: string;
  kind: MatchKind;
  distance: number;
}

interface Doc {
  product: Product;
  nameStem: string;
  brandStem: string;
  categoryStem: string;
  secondary: number;
  addedTime: number;
}

interface Match {
  doc: number;
  score: number;
}

interface MatchResult {
  matches: Match[];
  relaxed: boolean;
  correctedQuery?: string;
}

interface Phrase {
  text: string; // lower-case, shown to the user
  norm: string;
  words: string[];
  kind: 0 | 1 | 2 | 3; // 0 product name, 1 category, 2 brand, 3 tag
  weight: number; // how many were sold, so popular phrases come first
}

export interface EngineOptions {
  products: readonly Product[];
  synonymGroups: readonly (readonly string[])[];
}

export interface SearchEngine {
  search(request: SearchRequest): SearchResponse;
  suggest(query: string): SuggestResponse;
  discover(): DiscoveryResponse;
  noResultsHelp(query: string): NoResultsHelp;
}

// Popularity, rating and stock only break ties between similar matches. Their combined maximum
// (about 6) is below ONE name-word match (10), so they can never lift a weak match over a strong one.
function secondarySignal(product: Product): number {
  const stock = product.stock > 0 ? 2 : -4;
  const rating = Math.min(5, Math.max(0, product.rating)) * 0.4;
  const popularity = Math.min(2.5, Math.log10(product.sold + 1) * 0.6);
  return stock + rating + popularity;
}

const stemJoin = (text: string) => tokenize(text).map(stem).join(" ");

export function createSearchEngine({ products, synonymGroups }: EngineOptions): SearchEngine {
  // ---------- 1. Index (built once) ----------
  const docs: Doc[] = [];
  const postings = new Map<string, { doc: number; field: Field }[]>();
  const surfaces = new Map<string, string>(); // stem -> a readable word, for "did you mean"
  const phraseMap = new Map<string, Phrase>();
  const categoryStems = new Map<string, Set<string>>();
  const brandStems = new Map<string, Set<string>>();
  const categorySold = new Map<string, number>();

  function addPhrase(text: string | undefined, kind: Phrase["kind"], sold: number) {
    if (!text) return;
    const display = text.trim().toLowerCase().replace(/\s+/g, " ");
    const norm = normalize(display);
    if (!norm || norm.length < 2) return;
    const existing = phraseMap.get(norm);
    if (existing) {
      existing.weight += sold;
      if (kind < existing.kind) existing.kind = kind;
      return;
    }
    phraseMap.set(norm, { text: display, norm, words: norm.split(" "), kind, weight: sold });
  }

  products.forEach((product, index) => {
    const extras = getExtras(product);
    const fieldText: Record<Field, string> = {
      name: product.name,
      brand: product.brand ?? "",
      category: product.category ?? "",
      tags: (product.tags ?? []).join(" "),
      specs: (extras.details ?? []).map((detail) => detail.value).join(" "),
      description: product.description,
    };
    docs.push({
      product,
      nameStem: stemJoin(product.name),
      brandStem: stemJoin(product.brand ?? ""),
      categoryStem: stemJoin(product.category ?? ""),
      secondary: secondarySignal(product),
      addedTime: product.addedOn ? Date.parse(product.addedOn) || 0 : 0,
    });
    for (const field of FIELDS) {
      const seen = new Set<string>();
      for (const raw of tokenize(fieldText[field])) {
        const term = stem(raw);
        if (!surfaces.has(term)) surfaces.set(term, raw);
        if (seen.has(term)) continue;
        seen.add(term);
        const list = postings.get(term);
        if (list) list.push({ doc: index, field });
        else postings.set(term, [{ doc: index, field }]);
      }
    }
    addPhrase(product.name, 0, product.sold);
    addPhrase(product.category, 1, product.sold);
    addPhrase(product.brand, 2, product.sold);
    for (const tag of product.tags ?? []) addPhrase(tag, 3, product.sold);
    if (product.category) {
      categorySold.set(product.category, (categorySold.get(product.category) ?? 0) + product.sold);
      categoryStems.set(product.category, new Set(tokenize(product.category).map(stem)));
    }
    if (product.brand) brandStems.set(product.brand, new Set(tokenize(product.brand).map(stem)));
  });

  const vocab = Array.from(postings.keys()).sort();
  const byFirstLetter = new Map<string, string[]>();
  for (const term of vocab) {
    const list = byFirstLetter.get(term[0]);
    if (list) list.push(term);
    else byFirstLetter.set(term[0], [term]);
  }
  const phrases = Array.from(phraseMap.values());

  // Synonyms: every word maps to all the words that share a group with it.
  const synonymIndex = new Map<string, Set<string>>();
  for (const group of synonymGroups) {
    const stems = group.map((word) => stem(normalize(word)));
    for (const word of stems) {
      const set = synonymIndex.get(word) ?? new Set<string>();
      for (const other of stems) if (other !== word) set.add(other);
      synonymIndex.set(word, set);
    }
  }

  const allCategories = Array.from(categoryStems.keys());
  const popularCategories = [...allCategories].sort(
    (a, b) => (categorySold.get(b) ?? 0) - (categorySold.get(a) ?? 0),
  );

  // ---------- 2. Turning a query word into index words ----------
  function resolve(token: string, partial: boolean): Candidate[] {
    const found = new Map<string, Candidate>();
    const put = (term: string, kind: MatchKind, distance = 0) => {
      const current = found.get(term);
      if (!current || MATCH_FACTOR[kind] > MATCH_FACTOR[current.kind]) {
        found.set(term, { term, kind, distance });
      }
    };

    if (postings.has(token)) put(token, "exact");

    // Partial words: "head" finds headphone. The last word may be as short as 2 letters (the
    // person is still typing); earlier words need 3 so "to" or "in" cannot match half the shop.
    if (token.length >= (partial ? 2 : 3)) {
      let count = 0;
      for (let i = lowerBound(vocab, token); i < vocab.length && vocab[i].startsWith(token); i++) {
        if (vocab[i] === token) continue;
        put(vocab[i], "prefix");
        if (++count >= MAX_PREFIX_TERMS) break;
      }
    }

    for (const synonym of synonymIndex.get(token) ?? []) {
      if (postings.has(synonym)) put(synonym, "synonym");
    }

    // Spelling fixes are the last resort, and deliberately strict: the same first letter, one
    // edit for words up to 7 letters and two for longer words. Never for numbers or short words.
    if (found.size === 0 && token.length >= 4 && !/\d/.test(token)) {
      const limit = token.length >= 8 ? 2 : 1;
      let best = limit + 1;
      let close: string[] = [];
      for (const term of byFirstLetter.get(token[0]) ?? []) {
        const distance = editDistance(token, term, Math.min(limit, best));
        if (distance < best) {
          best = distance;
          close = [term];
        } else if (distance === best && distance <= limit) {
          close.push(term);
        }
      }
      for (const term of close) put(term, "fuzzy", best);
    }
    return [...found.values()];
  }

  // ---------- 3. Matching and scoring ----------
  const cache = new Map<string, MatchResult>();

  function collect(tokens: string[]) {
    const stems = tokens.map(stem);
    const totals = new Map<number, { score: number; matched: number }>();
    const fixes = new Map<number, string>();
    stems.forEach((token, position) => {
      const candidates = resolve(token, position === stems.length - 1);
      if (candidates.length > 0 && candidates.every((c) => c.kind === "fuzzy")) {
        const best = candidates.reduce((a, b) => (b.distance < a.distance ? b : a));
        fixes.set(position, surfaces.get(best.term) ?? best.term);
      }
      const perDoc = new Map<number, { best: number; rest: number }>();
      for (const candidate of candidates) {
        for (const { doc, field } of postings.get(candidate.term) ?? []) {
          const value = FIELD_WEIGHTS[field] * MATCH_FACTOR[candidate.kind];
          const current = perDoc.get(doc);
          if (!current) perDoc.set(doc, { best: value, rest: 0 });
          else if (value > current.best) {
            current.rest += current.best;
            current.best = value;
          } else current.rest += value;
        }
      }
      for (const [doc, { best, rest }] of perDoc) {
        const total = totals.get(doc) ?? { score: 0, matched: 0 };
        total.score += best + rest * 0.1;
        total.matched += 1;
        totals.set(doc, total);
      }
    });
    return { stems, totals, fixes };
  }

  function bonus(doc: Doc, phrase: string): number {
    let value = 0;
    if (doc.nameStem === phrase) value += BONUS.exactName;
    else if (doc.nameStem.startsWith(`${phrase} `)) value += BONUS.nameStarts;
    else if (` ${doc.nameStem} `.includes(` ${phrase} `)) value += BONUS.nameContains;
    if (doc.brandStem && doc.brandStem === phrase) value += BONUS.exactBrand;
    if (doc.categoryStem && doc.categoryStem === phrase) value += BONUS.exactCategory;
    return value;
  }

  function match(query: string): MatchResult {
    const tokens = queryTokens(query);
    const key = tokens.join(" ");
    const cached = cache.get(key);
    if (cached) return cached;

    let result: MatchResult;
    if (tokens.length === 0) {
      result = { matches: docs.map((doc, index) => ({ doc: index, score: doc.secondary })), relaxed: false };
    } else {
      const { stems, totals, fixes } = collect(tokens);
      const phrase = stems.join(" ");
      let relaxed = false;
      let wanted = tokens.length; // every word must match...
      let hits = [...totals].filter(([, total]) => total.matched >= wanted);
      if (hits.length === 0 && tokens.length >= 2) {
        // ...unless that finds nothing: then show products matching at least half the words.
        wanted = Math.ceil(tokens.length / 2);
        hits = [...totals].filter(([, total]) => total.matched >= wanted);
        relaxed = hits.length > 0;
      }
      const matches = hits.map(([doc, total]) => ({
        doc,
        score: total.score + bonus(docs[doc], phrase) + docs[doc].secondary,
      }));
      const correctedQuery =
        fixes.size > 0 && matches.length > 0
          ? tokens.map((token, position) => fixes.get(position) ?? token).join(" ")
          : undefined;
      result = { matches, relaxed, correctedQuery };
    }
    if (cache.size >= CACHE_SIZE) cache.delete(cache.keys().next().value as string);
    cache.set(key, result);
    return result;
  }

  // ---------- 4. Filters, sorting, facets ----------
  type Skip = "category" | "brand" | "price";

  function passes(product: Product, filters: SearchFilters, skip?: Skip): boolean {
    if (skip !== "category" && filters.categories.length > 0) {
      if (!product.category || !filters.categories.includes(product.category)) return false;
    }
    if (skip !== "brand" && filters.brands.length > 0) {
      if (!product.brand || !filters.brands.includes(product.brand)) return false;
    }
    if (skip !== "price") {
      if (filters.minPrice !== undefined && product.price < filters.minPrice) return false;
      if (filters.maxPrice !== undefined && product.price > filters.maxPrice) return false;
    }
    if (filters.minRating !== undefined && product.rating < filters.minRating) return false;
    if (filters.inStock && product.stock <= 0) return false;
    if (filters.onSale && !(product.oldPrice !== undefined && product.oldPrice > product.price)) {
      return false;
    }
    return true;
  }

  function sortMatches(list: Match[], sort: SortKey): Match[] {
    const a = (m: Match) => docs[m.doc];
    const bySold = (x: Match, y: Match) => a(y).product.sold - a(x).product.sold;
    const byId = (x: Match, y: Match) => (a(x).product.id < a(y).product.id ? -1 : 1);
    const compare: Record<SortKey, (x: Match, y: Match) => number> = {
      relevance: (x, y) => y.score - x.score || bySold(x, y),
      "price-asc": (x, y) => a(x).product.price - a(y).product.price || bySold(x, y),
      "price-desc": (x, y) => a(y).product.price - a(x).product.price || bySold(x, y),
      newest: (x, y) => a(y).addedTime - a(x).addedTime || bySold(x, y),
      "best-selling": (x, y) => bySold(x, y) || y.score - x.score,
      rating: (x, y) => a(y).product.rating - a(x).product.rating || bySold(x, y),
    };
    return [...list].sort((x, y) => compare[sort](x, y) || byId(x, y));
  }

  function facet(matches: Match[], read: (p: Product) => string | undefined): FacetCount[] {
    const counts = new Map<string, number>();
    for (const { doc } of matches) {
      const value = read(docs[doc].product);
      if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return [...counts]
      .map(([value, count]) => ({ value, count }))
      .sort((x, y) => y.count - x.count || x.value.localeCompare(y.value));
  }

  function search(request: SearchRequest): SearchResponse {
    const { query, filters, sort, limit = 24 } = request;
    const { matches, relaxed, correctedQuery } = match(query);
    const inScope = (skip?: Skip) => matches.filter((m) => passes(docs[m.doc].product, filters, skip));

    const kept = sortMatches(inScope(), sort);
    const priceScope = inScope("price");
    const prices = priceScope.map((m) => docs[m.doc].product.price);
    return {
      query,
      total: kept.length,
      unfilteredTotal: matches.length,
      products: kept.slice(0, limit).map((m) => docs[m.doc].product),
      categories: facet(inScope("category"), (p) => p.category),
      brands: facet(inScope("brand"), (p) => p.brand),
      priceRange: prices.length > 0 ? { min: Math.min(...prices), max: Math.max(...prices) } : null,
      correctedQuery,
      relaxed,
    };
  }

  // ---------- 5. Suggestions ----------
  function matchingEntities(entities: Map<string, Set<string>>, tokens: string[]): string[] {
    if (tokens.length === 0) return [];
    const wanted = tokens.map((token, position) =>
      new Set(resolve(stem(token), position === tokens.length - 1).map((c) => c.term)),
    );
    return [...entities]
      .filter(([, stems]) => wanted.every((set) => [...set].some((term) => stems.has(term))))
      .map(([name]) => name);
  }

  function completions(text: string): { text: string; matchLength: number }[] {
    const tokens = tokenize(text);
    if (tokens.length === 0) return [];
    const norm = tokens.join(" ");
    const typed = text.trim().toLowerCase().replace(/\s+/g, " ");
    const last = tokens[tokens.length - 1];
    const earlier = tokens.slice(0, -1);
    const ranked: { phrase: Phrase; rank: 0 | 1 }[] = [];
    for (const phrase of phrases) {
      if (phrase.norm === norm) continue;
      if (phrase.norm.startsWith(norm)) ranked.push({ phrase, rank: 0 });
      else if (
        phrase.words.some((word) => word.startsWith(last)) &&
        earlier.every((token) => phrase.words.some((word) => word.startsWith(token)))
      ) {
        ranked.push({ phrase, rank: 1 });
      }
    }
    ranked.sort(
      (x, y) =>
        x.rank - y.rank ||
        x.phrase.kind - y.phrase.kind ||
        y.phrase.weight - x.phrase.weight ||
        x.phrase.text.length - y.phrase.text.length,
    );
    return ranked.slice(0, 5).map(({ phrase, rank }) => ({
      text: phrase.text,
      matchLength: rank === 0 && phrase.text.startsWith(typed) ? typed.length : 0,
    }));
  }

  function suggest(query: string): SuggestResponse {
    const tokens = queryTokens(query);
    if (tokens.length === 0) return { terms: [], products: [], categories: [], brands: [] };
    const { matches, correctedQuery } = match(query);
    const top = sortMatches(matches, "relevance").slice(0, 5);

    let terms = completions(query);
    if (terms.length === 0 && correctedQuery) terms = completions(correctedQuery);
    const lead = correctedQuery
      ? [{ text: correctedQuery, matchLength: 0 }].filter(
          (item) => !terms.some((term) => term.text === item.text),
        )
      : [];

    return {
      terms: [...lead, ...terms].slice(0, 5),
      products: top.map((m) => docs[m.doc].product),
      categories: matchingEntities(categoryStems, tokens).slice(0, 3),
      brands: matchingEntities(brandStems, tokens).slice(0, 3),
      correctedQuery,
    };
  }

  // ---------- 6. Discovery (empty search box) and no-results help ----------
  // There is no analytics service yet, so "trending" is derived from what actually sells.
  function discover(): DiscoveryResponse {
    const bySales = [...products].sort((x, y) => y.sold - x.sold);
    const suggested = products
      .filter((p) => p.stock > 0 && p.rating >= 4.5)
      .sort((x, y) => y.rating - x.rating || y.sold - x.sold)
      .slice(0, 4);
    return {
      trending: bySales
        .slice(0, 5)
        .map((p) => p.name.replace(/\s*\(.*?\)\s*/g, " ").trim().toLowerCase()),
      categories: popularCategories.slice(0, 6),
      products: suggested,
    };
  }

  function noResultsHelp(query: string): NoResultsHelp {
    const tokens = queryTokens(query);
    const alternatives: string[] = [];
    for (const token of tokens) {
      const word = stem(token);
      if (postings.has(word)) continue;
      const limit = Math.max(2, Math.floor(word.length / 3));
      alternatives.push(
        ...vocab
          .map((term) => ({ term, distance: editDistance(word, term, limit) }))
          .filter((x) => x.distance <= limit)
          .sort((x, y) => x.distance - y.distance)
          .slice(0, 2)
          .map((x) => surfaces.get(x.term) ?? x.term),
      );
    }
    const unique = [...new Set(alternatives)].slice(0, 4);

    let similar: Product[] = [];
    if (tokens.length > 0) {
      const { totals } = collect(tokens);
      similar = [...totals]
        .map(([doc, total]) => ({ doc, score: total.score + docs[doc].secondary }))
        .sort((x, y) => y.score - x.score)
        .slice(0, 8)
        .map((m) => docs[m.doc].product);
    }
    if (similar.length === 0) {
      similar = products
        .filter((p) => p.stock > 0)
        .sort((x, y) => y.rating - x.rating || y.sold - x.sold)
        .slice(0, 8);
    }
    const related = [...new Set(similar.flatMap((p) => (p.category ? [p.category] : [])))].slice(0, 4);
    return {
      alternativeTerms: unique.length > 0 ? unique : discover().trending.slice(0, 3),
      relatedCategories: related.length > 0 ? related : popularCategories.slice(0, 4),
      similarProducts: similar,
    };
  }

  return { search, suggest, discover, noResultsHelp };
}
