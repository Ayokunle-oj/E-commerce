import { Heart } from "lucide-react";
import type { Product } from "../../../types/product";
import { useCart } from "../../../context/useCart";
import { useAuth } from "../../../auth/authContext";
import "./WishlistHeart.css";

function WishlistHeart({ product }: { product: Product }) {
  const { wishlist, toggleWishlist } = useCart();
  const { requireAuth } = useAuth();
  const saved = wishlist.some((w) => w.id === product.id);

  return (
    <button
      type="button"
      className="wishlist-heart"
      aria-pressed={saved}
      aria-label={`Save ${product.name} to wishlist`}
      onClick={() => {
        if (requireAuth("Sign in to save items to your wishlist.")) toggleWishlist(product);
      }}
    >
      <Heart size={17} aria-hidden="true" />
    </button>
  );
}
export default WishlistHeart;
