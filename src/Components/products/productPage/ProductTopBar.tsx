import { ArrowLeft, Heart, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";

interface ProductTopBarProps {
  wishlisted: boolean;
  cartCount: number;
  onBack: () => void;
  onToggleWishlist: () => void;
}

function ProductTopBar({
  wishlisted,
  cartCount,
  onBack,
  onToggleWishlist,
}: ProductTopBarProps) {
  return (
    <header className="product-top-bar">
      <button
        className="product-top-bar__button"
        type="button"
        onClick={onBack}
        aria-label="Go back"
      >
        <ArrowLeft size={22} aria-hidden="true" />
      </button>

      <nav className="product-top-bar__actions" aria-label="Product actions">
        <button
          className="product-top-bar__button"
          type="button"
          onClick={onToggleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wishlisted}
        >
          <Heart
            size={22}
            fill={wishlisted ? "currentColor" : "none"}
            aria-hidden="true"
          />
        </button>
        <Link
          className="product-top-bar__button product-top-bar__cart"
          to="/cart"
          aria-label={`Cart${cartCount > 0 ? `, ${cartCount} items` : ""}`}
        >
          <ShoppingBag size={22} aria-hidden="true" />
          {cartCount > 0 && (
            <span className="product-top-bar__count" aria-hidden="true">
              {cartCount}
            </span>
          )}
        </Link>
      </nav>
    </header>
  );
}

export default ProductTopBar;
