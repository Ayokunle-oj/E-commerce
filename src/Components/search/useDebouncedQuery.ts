import { useEffect, useState } from "react";

/**
 * Follows `value` after it has stopped changing for `delay` ms. An empty value passes through
 * at once, so clearing the box shows recent searches immediately instead of 150ms later.
 */
export function useDebouncedQuery(value: string, delay = 150): string {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return value === "" ? "" : debounced;
}
