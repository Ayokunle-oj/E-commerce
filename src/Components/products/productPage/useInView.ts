import { useEffect, useState, type RefObject } from "react";

/**
 * True while the element is on screen. Starts as false and stays false where
 * IntersectionObserver does not exist, so anything that depends on "not visible" stays shown.
 */
export function useInView(ref: RefObject<Element | null>): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return inView;
}
