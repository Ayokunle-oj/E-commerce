import type { ReactNode } from "react";
import { useDelayedFlag } from "../../hooks/useDelayedFlag";
import LoadError from "./LoadError";
import "./skeleton.css";

interface ResourceState<T> {
  status: "loading" | "error" | "success";
  data?: T;
  retry: () => void;
}

interface ResourceViewProps<T> {
  /** From useResource() (or any hook that returns the same shape). */
  state: ResourceState<T>;
  /** The page-shaped skeleton for this page. */
  skeleton: ReactNode;
  /** What is being loaded, for the error message. */
  what?: string;
  /** Return true when the data came back but has nothing in it. */
  isEmpty?: (data: T) => boolean;
  /** Shown instead of the page when the data is empty. */
  empty?: ReactNode;
  children: ReactNode | ((data: T) => ReactNode);
}

/**
 * Chooses between the four things a data-driven screen can be:
 *   loading  -> the skeleton (only if the load is not nearly instant)
 *   error    -> an error state with a retry button, never an endless skeleton
 *   empty    -> the empty state
 *   success  -> the real content (also while a background refresh runs)
 */
function ResourceView<T>({
  state,
  skeleton,
  what,
  isEmpty,
  empty,
  children,
}: ResourceViewProps<T>) {
  const loading = state.status === "loading";
  const showSkeleton = useDelayedFlag(loading && state.data === undefined);

  if (loading && state.data === undefined) {
    return showSkeleton ? (
      <>{skeleton}</>
    ) : (
      <div className="skeleton-reserve" aria-hidden="true" />
    );
  }

  if (state.status === "error" || state.data === undefined) {
    return <LoadError what={what} onRetry={state.retry} />;
  }

  if (isEmpty?.(state.data)) return <>{empty ?? null}</>;

  return (
    <>{typeof children === "function" ? children(state.data) : children}</>
  );
}

export default ResourceView;
