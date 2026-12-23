import { memo } from "react";
// The card, grid and row shells reuse the real components' own classes (already in the app's
// main bundle), so spacing, borders, radii and the grid breakpoints are exactly the real ones.
import "../../products/productCard/ProductCard.css";
import "../../products/productGrid/ProductGrid.css";
import { Skeleton, SkeletonButton, SkeletonText } from "../Skeleton";
import SkeletonRegion from "../SkeletonRegion";
import "./pageSkeletons.css";
import GridCardSkeleton from "./GridCardSkeleton";

/** One product card: square picture, name, description, rating, quality bar, price and add button. */
export const ProductCardSkeleton = memo(function ProductCardSkeleton() {
  return (
    <article className="product-card">
      <div className="product-card__media">
        <Skeleton fill radius="none" />
      </div>

      <div className="product-card__body">
        <SkeletonText lines={2} size="sm" lastLineWidth="55%" />
        <SkeletonText lines={2} size="xs" lastLineWidth="70%" />

        <div className="sk-card__meta">
          <Skeleton width="5.25rem" height="0.75rem" />
          <Skeleton width="2.25rem" height="0.75rem" />
        </div>

        <div className="sk-card__quality">
          <Skeleton width="2.25rem" height="0.5rem" />
          <Skeleton width="2.75rem" height={4} radius="pill" />
          <Skeleton width="1.5rem" height="0.5rem" />
        </div>

        <div className="product-card__footer">
          <div className="sk-card__prices">
            <Skeleton width="4.5rem" height="1rem" />
            <Skeleton width="3.5rem" height="0.75rem" />
          </div>
          <SkeletonButton size="sm" width="4.25rem" radius="pill" />
        </div>
      </div>
    </article>
  );
});

interface ProductGridSkeletonProps {
  /** How many cards. The grid has 2 to 5 columns, so a multiple of 10 always fills the last row. */
  count?: number;
  label?: string;
}

/** The product grid (home, category lists). Same columns and gaps as ProductGrid. */
export function ProductGridSkeleton({
  count = 10,
  label = "products",
}: ProductGridSkeletonProps) {
  return (
    <SkeletonRegion label={label}>
      <ul className="product-grid">
        {Array.from({ length: count }, (_, index) => (
          <li key={index} className="product-grid__item">
            <GridCardSkeleton />
          </li>
        ))}
      </ul>
    </SkeletonRegion>
  );
}

interface ProductRowSkeletonProps {
  count?: number;
  /** "panel": the category page rows. "similar": the row under a product. */
  variant?: "panel" | "similar";
}

/** One line of cards that scrolls sideways. */
export function ProductRowSkeleton({
  count = 6,
  variant = "panel",
}: ProductRowSkeletonProps) {
  return (
    <SkeletonRegion label="products">
      <ul className={`sk-row sk-row--${variant}`}>
        {Array.from({ length: count }, (_, index) => (
          <li key={index} className="sk-row__item">
            <ProductCardSkeleton />
          </li>
        ))}
      </ul>
    </SkeletonRegion>
  );
}
