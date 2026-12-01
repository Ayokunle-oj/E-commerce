import { createContext, useContext, type ReactNode } from "react";
import "./skeleton.css";

// Skeletons are built from smaller skeletons (a page contains a grid, a grid contains cards).
// Only the OUTERMOST region announces "Loading", so a screen reader hears it once.
const InsideRegion = createContext(false);

interface SkeletonRegionProps {
  /** What is loading, as a short phrase: "products", "your cart". Read out as "Loading your cart…". */
  label: string;
  /** Layout class for the skeleton itself (the same class the real page uses, where possible). */
  className?: string;
  children: ReactNode;
}

/**
 * Wraps a skeleton so it is accessible:
 * - screen readers get a single polite "Loading …" message and the busy state,
 * - the placeholder shapes are hidden from them (they carry no meaning).
 */
function SkeletonRegion({ label, className, children }: SkeletonRegionProps) {
  const nested = useContext(InsideRegion);

  if (nested) return <div className={className}>{children}</div>;

  return (
    <InsideRegion.Provider value={true}>
      <div role="status" aria-live="polite" aria-busy="true">
        <span className="skeleton-sr">Loading {label}…</span>
        <div className={className} aria-hidden="true">
          {children}
        </div>
      </div>
    </InsideRegion.Provider>
  );
}

export default SkeletonRegion;
