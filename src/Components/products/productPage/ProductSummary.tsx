import { ShieldCheck } from "lucide-react";
import RatingStars from "../../products/productCard/RatingStars";
import { BRAND_NAME } from "../../../data/brand";
import "./productSummary.css";

interface ProductSummaryProps {
  name: string;
  rating: number; // exact average, shown with one decimal
  reviewCount: number;
  sold: number;
  verified?: boolean;
  brand?: string;
  onShowReviews: () => void;
}

const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

// Name first, then rating / reviews / sold. The price comes right after this block.
function ProductSummary({
  name,
  rating,
  reviewCount,
  sold,
  verified,
  brand,
  onShowReviews,
}: ProductSummaryProps) {
  const hasReviews = reviewCount > 0;

  return (
    <div className="product-summary">
      <h1 className="product-summary__name">{name}</h1>

      <p className="product-summary__meta">
        <span className="product-summary__rating">
          <RatingStars rating={rating} size={16} />
          {hasReviews && (
            <span className="product-summary__rating-value" aria-hidden="true">
              {rating.toFixed(1)}
            </span>
          )}
        </span>
        <button
          type="button"
          className="product-summary__reviews"
          onClick={onShowReviews}
        >
          {hasReviews
            ? `(${reviewCount.toLocaleString("en")} ${reviewCount === 1 ? "review" : "reviews"})`
            : "No reviews yet"}
        </button>
        <span className="product-summary__divider" aria-hidden="true">
          |
        </span>
        <span className="product-summary__sold">{compact.format(sold)} sold</span>
      </p>

      {(verified || brand) && (
        <p className="product-summary__tags">
          {verified && (
            <span className="product-summary__verified">
              <ShieldCheck size={14} aria-hidden="true" />
              Verified by {BRAND_NAME}
            </span>
          )}
          {brand && <span className="product-summary__brand">Brand: {brand}</span>}
        </p>
      )}
    </div>
  );
}

export default ProductSummary;
