import { formatNaira } from "../../../Pages/cart/cartUtils";
import "./productPrice.css";

interface ProductPriceProps {
  price: number; // the price, or the lowest price while options are still open
  priceMax?: number; // higher than price while options are still open
  oldPrice?: number; // only passed when it really is higher than the price
  discount?: number; // percent. A range shows the biggest discount in it
}

function ProductPrice({ price, priceMax, oldPrice, discount = 0 }: ProductPriceProps) {
  // Options still open: show the cheapest price with "From". It changes once an option is chosen.
  const isRange = priceMax !== undefined && priceMax > price;
  const was = !isRange && oldPrice !== undefined && oldPrice > price ? oldPrice : undefined;
  const showDiscount = discount >= 1;

  return (
    <div className="product-price">
      <span className="product-price__now" aria-live="polite" aria-atomic="true">
        {isRange && <span className="product-price__from">From </span>}
        {formatNaira(price)}
      </span>
      {(was !== undefined || showDiscount) && (
        <span className="product-price__was">
          {was !== undefined && (
            <>
              <span className="product-price__sr">Original price </span>
              <s className="product-price__old">{formatNaira(was)}</s>
            </>
          )}
          {showDiscount && (
            <span className="product-price__discount">
              {isRange ? `Up to ${discount}% OFF` : `${discount}% OFF`}
            </span>
          )}
        </span>
      )}
    </div>
  );
}

export default ProductPrice;
