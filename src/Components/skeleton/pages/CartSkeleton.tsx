import { Skeleton, SkeletonButton, SkeletonImage, SkeletonText } from "../Skeleton";
import SkeletonRegion from "../SkeletonRegion";
import { PageHeaderSkeleton } from "./PageHeaderSkeleton";
import "./pageSkeletons.css";

function CartItemSkeleton() {
  return (
    <li className="sk-cart-item">
      <div className="sk-cart-item__thumb">
        <SkeletonImage ratio={1} radius="md" />
      </div>
      <div className="sk-cart-item__info">
        <div className="sk-cart-item__top">
          <SkeletonText size="sm" lines={2} lastLineWidth="55%" />
          <Skeleton width="2rem" height="2rem" radius="circle" />
        </div>
        <SkeletonText size="xs" width="40%" />
        <div className="sk-cart-item__bottom">
          <div className="sk-cart-item__prices">
            <Skeleton width="4.75rem" height="1rem" />
            <Skeleton width="3.25rem" height="0.75rem" />
          </div>
          <Skeleton width="6.75rem" height="2.25rem" radius="pill" />
        </div>
      </div>
    </li>
  );
}

const SUMMARY_ROWS = [0, 1];

/**
 * The cart. Mirrors Pages/cart/Cart.tsx:
 *   header -> item rows (picture, name, price, quantity stepper) | order summary (promo code, totals, checkout)
 *   and on phones the checkout bar stuck above the bottom navigation.
 */
function CartSkeleton({ items = 3 }: { items?: number }) {
  return (
    <SkeletonRegion label="your cart" className="sk-cart">
      <PageHeaderSkeleton />

      <div className="sk-cart__layout">
        <ul className="sk-cart__list">
          {Array.from({ length: items }, (_, index) => (
            <CartItemSkeleton key={index} />
          ))}
        </ul>

        <aside className="sk-cart__aside">
          <div className="sk-cart__summary">
            <SkeletonText size="lg" width="8rem" />
            <Skeleton height={44} radius="md" />
            <div className="sk-cart__rows">
              {SUMMARY_ROWS.map((row) => (
                <div key={row} className="sk-cart__row">
                  <SkeletonText size="sm" width="9rem" />
                  <SkeletonText size="sm" width="4.5rem" />
                </div>
              ))}
              <div className="sk-cart__row sk-cart__row--total">
                <SkeletonText size="lg" width="4rem" />
                <SkeletonText size="lg" width="6rem" />
              </div>
            </div>
            <div className="sk-cart__checkout">
              <SkeletonButton size="lg" />
            </div>
          </div>
        </aside>
      </div>

      <div className="sk-cart__bar">
        <SkeletonButton size="lg" />
      </div>
    </SkeletonRegion>
  );
}

export default CartSkeleton;
