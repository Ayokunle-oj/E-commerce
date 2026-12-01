import { Suspense, type ReactNode } from "react";
import DelayedFallback from "./DelayedFallback";

interface RouteBoundaryProps {
  /** The skeleton made for THIS route. */
  skeleton: ReactNode;
  children: ReactNode;
}

/**
 * Wraps one route.
 * - Lazy page file still downloading -> Suspense shows the route's skeleton (after a short delay).
 * - Anything crashes or fails        -> the existing ErrorBoundary / LoadError, never a stuck skeleton.
 */
function RouteBoundary({ skeleton, children }: RouteBoundaryProps) {
  return (
    <Suspense fallback={<DelayedFallback>{skeleton}</DelayedFallback>}>
      {children}
    </Suspense>
  );
}

export default RouteBoundary;
