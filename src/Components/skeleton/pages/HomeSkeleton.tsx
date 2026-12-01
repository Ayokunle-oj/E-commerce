import SkeletonRegion from "../SkeletonRegion";
import { HeroSkeleton } from "./HeroSkeleton";
import { SuggestedPicksSkeleton } from "./SuggestedPicksSkeleton";
import { ProductGridSkeleton } from "./ProductCardSkeleton";

/**
 * Home: banner, suggested picks strip, product grid. The same three blocks, in the same order,
 * as Pages/home/Home.tsx.
 */
function HomeSkeleton() {
  return (
    <SkeletonRegion label="the home page">
      <HeroSkeleton />
      <SuggestedPicksSkeleton />
      <ProductGridSkeleton count={10} />
    </SkeletonRegion>
  );
}

export default HomeSkeleton;
