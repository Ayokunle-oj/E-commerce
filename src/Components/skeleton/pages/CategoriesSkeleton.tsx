import { useSearchParams } from "react-router-dom";
import { Skeleton, SkeletonText } from "../Skeleton";
import SkeletonRegion from "../SkeletonRegion";
import { HeroSkeleton } from "./HeroSkeleton";
import {
  ProductGridSkeleton,
  ProductRowSkeleton,
} from "./ProductCardSkeleton";
import "./pageSkeletons.css";

// Chip widths vary, like real category names do ("Bags" is shorter than "Stationery")
const CHIP_WIDTHS = [
  "4.5rem",
  "5.5rem",
  "4rem",
  "6rem",
  "5rem",
  "6.5rem",
  "4.75rem",
  "5.25rem",
];

type CategoriesView = "overview" | "category" | "list";

/** A coloured section of the page: title bar with "See all", then its products. */
function PanelSkeleton({
  layout,
  seeAll = false,
}: {
  layout: "row" | "grid";
  seeAll?: boolean;
}) {
  return (
    <section className="sk-panel">
      <header className="sk-panel__header">
        <div>
          <SkeletonText size="lg" width="9rem" />
          <SkeletonText size="xs" width="13rem" className="sk-panel__subtitle" />
        </div>
        {seeAll && <Skeleton width="5.5rem" height="2.25rem" radius="pill" />}
      </header>
      {layout === "row" ? (
        <ProductRowSkeleton variant="panel" count={6} />
      ) : (
        <ProductGridSkeleton count={8} />
      )}
    </section>
  );
}

/**
 * The Categories page. Mirrors Pages/categories/Categories.tsx, which has three looks:
 *   overview  - banner, then four rows of products (each with "See all")
 *   category  - one grid of the chosen category (?cat=Bags)
 *   list      - "All categories" link, then one grid (?list=best-sellers)
 * The top part (title, search on phones, filter, category chips) is the same in all three.
 */
function CategoriesSkeleton({ view = "overview" }: { view?: CategoriesView }) {
  return (
    <SkeletonRegion label="categories" className="sk-categories">
      <header className="sk-categories__top">
        <div className="sk-categories__title">
          <SkeletonText size="xl" width="9rem" />
        </div>
        <div className="sk-categories__search">
          <Skeleton height={48} radius="pill" />
        </div>
        <div className="sk-categories__filter">
          <Skeleton className="sk-categories__filter-button" radius="pill" />
        </div>
        <ul className="sk-chips">
          {CHIP_WIDTHS.map((width) => (
            <li key={width}>
              <Skeleton width={width} height={40} radius="pill" />
            </li>
          ))}
        </ul>
      </header>

      <div className="sk-categories__sections">
        {view === "overview" && (
          <>
            <HeroSkeleton />
            <PanelSkeleton layout="row" seeAll />
            <PanelSkeleton layout="row" seeAll />
            <PanelSkeleton layout="row" seeAll />
            <PanelSkeleton layout="row" seeAll />
          </>
        )}
        {view === "list" && (
          <>
            <div className="sk-categories__back">
              <Skeleton width="7rem" height="1rem" />
            </div>
            <PanelSkeleton layout="grid" />
          </>
        )}
        {view === "category" && <PanelSkeleton layout="grid" />}
      </div>
    </SkeletonRegion>
  );
}

export default CategoriesSkeleton;

/** Picks the look from the address, the same way the page does (?cat= / ?list=). */
export function CategoriesRouteSkeleton() {
  const [params] = useSearchParams();
  const view: CategoriesView = params.get("cat")
    ? "category"
    : params.get("list")
      ? "list"
      : "overview";
  return <CategoriesSkeleton view={view} />;
}
