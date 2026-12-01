import {
  Skeleton,
  SkeletonButton,
  SkeletonImage,
  SkeletonText,
} from "../Skeleton";
import SkeletonRegion from "../SkeletonRegion";
import { ProductRowSkeleton } from "./ProductCardSkeleton";
import "./pageSkeletons.css";

const THUMBS = [0, 1, 2, 3];
const SPEC_ROWS = [0, 1, 2, 3, 4];
const CHECK_ROWS = [0, 1, 2, 3];
const DELIVERY_ROWS = [0, 1, 2];

/**
 * The product page. Mirrors Components/products/productPage/ProductPage.tsx, block by block:
 *   top bar (phones) -> gallery | price, name + rating, delivery, buy buttons
 *   -> description, specifications, inspection report, similar items -> sticky buy bar (phones)
 */
function ProductPageSkeleton() {
  return (
    <SkeletonRegion label="the product" className="sk-product">
      {/* Phones: back, wishlist and cart buttons */}
      <div className="sk-product__bar">
        <Skeleton width="2.5rem" height="2.5rem" radius="circle" />
        <div className="sk-product__bar-actions">
          <Skeleton width="2.5rem" height="2.5rem" radius="circle" />
          <Skeleton width="2.5rem" height="2.5rem" radius="circle" />
        </div>
      </div>

      <div className="sk-product__top">
        <div className="sk-product__gallery">
          <div className="sk-product__frame">
            <SkeletonImage ratio={1} radius="none" />
            <span className="sk-product__counter">
              <Skeleton width="2.25rem" height="1.25rem" radius="pill" />
            </span>
          </div>
          {/* Tablet and up: thumbnails under the picture */}
          <div className="sk-product__thumbs">
            {THUMBS.map((thumb) => (
              <Skeleton key={thumb} width="4rem" height="4rem" radius="md" />
            ))}
          </div>
        </div>

        <div className="sk-product__info">
          <div className="sk-product__price">
            <SkeletonText size="xl" width="8rem" />
            <Skeleton width="4.5rem" height="1rem" />
            <Skeleton width="2.5rem" height="1.25rem" radius="pill" />
          </div>

          <div className="sk-product__summary">
            <SkeletonText size="lg" lines={2} lastLineWidth="55%" />
            <div className="sk-product__meta">
              <Skeleton width="5.5rem" height="0.875rem" />
              <Skeleton width="3.5rem" height="0.875rem" />
            </div>
            <div className="sk-product__tags">
              <Skeleton width="5rem" height="1.375rem" radius="pill" />
            </div>
          </div>

          <div className="sk-box sk-product__delivery">
            {DELIVERY_ROWS.map((row) => (
              <div key={row} className="sk-product__delivery-row">
                <Skeleton width="1.25rem" height="1.25rem" radius="circle" />
                <div className="sk-product__delivery-text">
                  <SkeletonText size="sm" width="45%" />
                  <SkeletonText size="xs" width="75%" />
                </div>
              </div>
            ))}
          </div>

          {/* Tablet and up: the buy buttons sit here. Phones use the sticky bar at the bottom. */}
          <div className="sk-product__buy">
            <SkeletonButton size="lg" />
          </div>
        </div>
      </div>

      <div className="sk-product__sections">
        <section className="sk-box">
          <SkeletonText size="lg" width="8rem" />
          <SkeletonText size="sm" lines={4} lastLineWidth="45%" />
          <Skeleton width="4.5rem" height="0.875rem" />
        </section>

        <section className="sk-box">
          <SkeletonText size="lg" width="9rem" />
          <div className="sk-product__specs">
            {SPEC_ROWS.map((row) => (
              <div key={row} className="sk-product__spec-row">
                <SkeletonText size="sm" width="60%" />
                <SkeletonText size="sm" width="80%" />
              </div>
            ))}
          </div>
        </section>

        <section className="sk-box">
          <div className="sk-product__inspection-title">
            <Skeleton width="1.25rem" height="1.25rem" radius="circle" />
            <SkeletonText size="lg" width="10rem" />
          </div>
          <div className="sk-product__checks">
            {CHECK_ROWS.map((row) => (
              <div key={row} className="sk-product__check">
                <Skeleton width="1rem" height="1rem" radius="circle" />
                <SkeletonText size="sm" width={row % 2 ? "60%" : "75%"} />
              </div>
            ))}
          </div>
          <SkeletonText size="xs" lines={2} lastLineWidth="50%" />
        </section>

        <section>
          <div className="sk-product__similar-head">
            <SkeletonText size="lg" width="8rem" />
            <Skeleton width="3.5rem" height="0.875rem" />
          </div>
          <ProductRowSkeleton variant="similar" count={6} />
        </section>
      </div>

      {/* Phones: the buy bar stuck to the bottom of the screen */}
      <div className="sk-product__sticky">
        <Skeleton width="5.5rem" height="1.5rem" />
        <SkeletonButton size="lg" />
      </div>
    </SkeletonRegion>
  );
}

export default ProductPageSkeleton;
