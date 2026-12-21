import { isId, isMethod } from "../../services/paymentValidation";
import type { PaymentMethodKind, SavedCard } from "../../types/payment";

/** What the shopper picked. `cardId` is a saved card's id, or "new". Only used when kind is "card". */
export interface MethodSelection {
  kind: PaymentMethodKind;
  cardId: string;
}

export const NEW_CARD = "new";
const KEY = "fimba-last-payment-method";
const FALLBACK: MethodSelection = { kind: "transfer", cardId: NEW_CARD };

/** The method used last time (or the default). Only a method name and a card id are kept, never card details. */
export function readLastMethod(): MethodSelection {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
    if (typeof raw !== "object" || raw === null) return FALLBACK;
    const { kind, cardId } = raw as Record<string, unknown>;
    if (!isMethod(kind)) return FALLBACK;
    return { kind, cardId: isId(cardId) ? cardId : NEW_CARD };
  } catch {
    return FALLBACK;
  }
}

export function saveLastMethod(selection: MethodSelection): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(selection));
  } catch {
    /* storage can be unavailable; the default is used next time */
  }
}

/** A saved card that no longer exists falls back to the first saved card, or a new card. */
export function fixSelection(selection: MethodSelection, cards: SavedCard[]): MethodSelection {
  if (selection.kind !== "card") return selection;
  if (selection.cardId === NEW_CARD || cards.some((c) => c.id === selection.cardId))
    return selection;
  return { kind: "card", cardId: cards[0]?.id ?? NEW_CARD };
}

export function describeSelection(selection: MethodSelection, cards: SavedCard[]) {
  if (selection.kind === "transfer")
    return { title: "Bank transfer", detail: "Pay from your banking app" };
  if (selection.kind === "ussd")
    return { title: "USSD", detail: "Dial a code, no internet needed" };
  const card = cards.find((c) => c.id === selection.cardId);
  return card
    ? { title: `${card.brand} •••• ${card.last4}`, detail: "Saved card" }
    : { title: "New card", detail: "Typed on Paystack’s secure page" };
}
