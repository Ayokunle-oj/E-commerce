import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getQuote } from "../../services/paymentService";
import type { CartLine } from "../../types/cart";
import type { Quote, QuoteLineInput } from "../../types/payment";

export type QuoteState =
  | { status: "loading" }
  | { status: "ready"; quote: Quote; refreshing: boolean }
  | { status: "error"; message: string };

type Stored =
  | { status: "loading" }
  | { status: "ready"; quote: Quote; key: string }
  | { status: "error"; message: string; key: string };

/** The order's lines as ids and quantities only. Prices never come from the browser. */
export function toQuoteLines(items: CartLine[]): QuoteLineInput[] {
  return items.map((i) => ({ productId: i.id, variantId: i.variantId, quantity: i.quantity }));
}

/**
 * Asks the payment service for the real price. Every change of cart or coupon asks again, and
 * the old invoice stays on screen (marked refreshing) until the new one arrives.
 * An answer to an old question is thrown away, so a slow reply can never show a wrong total.
 * `onPromoRejected` runs when the coupon was refused, so the page can drop it and say why.
 * With `enabled` false it stops asking (used after payment, when the cart is already empty).
 */
export function useCheckoutQuote(
  items: CartLine[],
  promoCode: string | null,
  userId: string,
  enabled: boolean,
  onPromoRejected: (message: string) => void,
) {
  const lines = useMemo(() => toQuoteLines(items), [items]);
  const [attempt, setAttempt] = useState(0);
  const [stored, setStored] = useState<Stored>({ status: "loading" });
  const key = useMemo(
    () => JSON.stringify([lines, promoCode, userId, attempt]),
    [lines, promoCode, userId, attempt],
  );
  const rejected = useRef(onPromoRejected);
  useEffect(() => {
    rejected.current = onPromoRejected;
  });

  useEffect(() => {
    if (!enabled) return;
    let stale = false; // set when this question is replaced by a newer one
    getQuote(lines, promoCode, { userId })
      .then((result) => {
        if (stale) return;
        if (!result.ok) {
          setStored({ status: "error", message: result.message, key });
          return;
        }
        setStored({ status: "ready", quote: result.quote, key });
        if (result.promoMessage) rejected.current(result.promoMessage);
      })
      .catch(() => {
        if (!stale)
          setStored({
            status: "error",
            message: "We couldn’t load your invoice. Check your connection and try again.",
            key,
          });
      });
    return () => {
      stale = true;
    };
  }, [lines, promoCode, userId, enabled, key]);

  const state: QuoteState =
    stored.status === "ready"
      ? { status: "ready", quote: stored.quote, refreshing: enabled && stored.key !== key }
      : stored.status === "error" && stored.key === key
        ? { status: "error", message: stored.message }
        : { status: "loading" };

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { state, reload };
}
