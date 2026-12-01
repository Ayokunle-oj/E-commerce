import { memo } from "react";
import { Skeleton, SkeletonText } from "../Skeleton";
import "./pageSkeletons.css";

/**
 * The header row that Cart and Wishlist share: back button, title with item count, and a round
 * button on the right. On tablet and up the back button goes and the title sits on the left.
 */
export const PageHeaderSkeleton = memo(function PageHeaderSkeleton() {
  return (
    <div className="sk-pagehead">
      <span className="sk-pagehead__back">
        <Skeleton width="2.5rem" height="2.5rem" radius="circle" />
      </span>
      <div className="sk-pagehead__heading">
        <SkeletonText size="xl" width="7rem" />
        <SkeletonText size="sm" width="4rem" />
      </div>
      <Skeleton width="2.5rem" height="2.5rem" radius="circle" />
    </div>
  );
});
