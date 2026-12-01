import { useSyncExternalStore } from "react";
import { reviewService } from "./reviewService";

export function useReviewSummary(productId: string) {
  return useSyncExternalStore(
    (listener) => reviewService.subscribe(productId, listener),
    () => reviewService.getSummary(productId),
    () => reviewService.getSummary(productId),
  );
}
