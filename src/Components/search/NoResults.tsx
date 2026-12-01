import { Link } from "react-router-dom";
import { SearchX } from "lucide-react";
import EmptyState from "../Ui/EmptyState";
import { Button } from "../Ui/Button";
import ProductGrid from "../products/productGrid/ProductGrid";
import { categoryUrl, searchUrl } from "./searchParams";
import { useNoResultsHelp } from "./useSearchResults";
import "./searchFilters.css";

interface NoResultsProps {
  query: string;
  unfilteredTotal: number; // how many matched before the filters
  hasFilters: boolean;
  onClearFilters: () => void;
}

/** Shown instead of an empty page. Always offers a next step. */
export function NoResults({ query, unfilteredTotal, hasFilters, onClearFilters }: NoResultsProps) {
  const filtersHidAll = hasFilters && unfilteredTotal > 0;
  const { data: help } = useNoResultsHelp(query);

  return (
    <div className="no-results">
      <EmptyState
        icon={SearchX}
        title={filtersHidAll ? "No products match these filters" : query ? `No results for “${query}”` : "Nothing to show"}
        actions={
          hasFilters ? (
            <Button variant="primary" onClick={onClearFilters}>
              Clear all filters
            </Button>
          ) : undefined
        }
      >
        {filtersHidAll
          ? `${unfilteredTotal} ${unfilteredTotal === 1 ? "product matches" : "products match"} your search without the filters.`
          : "Check the spelling, or try a shorter or more general word."}
      </EmptyState>

      {help && !filtersHidAll && (
        <>
          {help.alternativeTerms.length > 0 && (
            <section className="no-results__block" aria-labelledby="nr-try">
              <h2 id="nr-try" className="no-results__title">
                Try searching for
              </h2>
              <ul className="no-results__chips" role="list">
                {help.alternativeTerms.map((term) => (
                  <li key={term}>
                    <Link className="no-results__chip" to={searchUrl(term)}>
                      {term}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {help.relatedCategories.length > 0 && (
            <section className="no-results__block" aria-labelledby="nr-cats">
              <h2 id="nr-cats" className="no-results__title">
                Browse categories
              </h2>
              <ul className="no-results__chips" role="list">
                {help.relatedCategories.map((name) => (
                  <li key={name}>
                    <Link className="no-results__chip" to={categoryUrl(name)}>
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {help.similarProducts.length > 0 && (
            <section className="no-results__block" aria-labelledby="nr-like">
              <h2 id="nr-like" className="no-results__title">
                You might like
              </h2>
              <ProductGrid products={help.similarProducts} />
            </section>
          )}
        </>
      )}
    </div>
  );
}
