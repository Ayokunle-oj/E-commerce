import { Skeleton, SkeletonImage, SkeletonText } from "../Skeleton";
import SkeletonRegion from "../SkeletonRegion";
import { PageHeaderSkeleton } from "./PageHeaderSkeleton";
import "./pageSkeletons.css";

function WishlistItemSkeleton() {
  return (
    <li className="sk-wish-item">
      <div className="sk-wish-item__thumb">
        <SkeletonImage ratio={1} radius="md" />
      </div>
      <div className="sk-wish-item__info">
        <SkeletonText size="sm" lines={2} lastLineWidth="60%" />
        <Skeleton width="4.5rem" height="0.8125rem" />
        <div className="sk-wish-item__prices">
          <Skeleton width="4.75rem" height="1rem" />
          <Skeleton width="3.25rem" height="0.75rem" />
        </div>
      </div>
      <div className="sk-wish-item__actions">
        <Skeleton className="sk-wish-item__move" height="2.5rem" radius="md" />
        <Skeleton width="2.5rem" height="2.5rem" radius="md" />
      </div>
    </li>
  );
}

/**
 * The wishlist. Mirrors Pages/wishlist/Wishlist.tsx and WishlistItem.tsx:
 * the shared header, then saved items (picture, name, price, "Move to cart", remove)
 * in 1 column on phones, 2 on tablets and 3 on laptops.
 */
function WishlistSkeleton({ items = 6 }: { items?: number }) {
  return (
    <SkeletonRegion label="your wishlist" className="sk-wishlist">
      <PageHeaderSkeleton />
      <ul className="sk-wishlist__list">
        {Array.from({ length: items }, (_, index) => (
          <WishlistItemSkeleton key={index} />
        ))}
      </ul>
    </SkeletonRegion>
  );
}

export default WishlistSkeleton;
