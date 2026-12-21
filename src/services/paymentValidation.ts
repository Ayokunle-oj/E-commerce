// Every value that goes to the payment service is cleaned and checked here first.
// This is a second layer of defence for honest users. The real checks happen again on the
// server, because anything checked in the browser can be skipped by an attacker.
import { cleanSingleLine, toPromoCode } from "../data/inputRules";
import type {
  PaymentMethodKind,
  QuoteLineInput,
} from "../types/payment";

export const MAX_LINES = 50;
export const MAX_QUANTITY = 99;

const ID = /^[A-Za-z0-9_-]{1,64}$/;
const KEY = /^[A-Za-z0-9-]{8,64}$/;
const METHODS: readonly PaymentMethodKind[] = ["transfer", "card", "ussd"];

export const isId = (value: unknown): value is string =>
  typeof value === "string" && ID.test(value);

export const isIdempotencyKey = (value: unknown): value is string =>
  typeof value === "string" && KEY.test(value);

export const isMethod = (value: unknown): value is PaymentMethodKind =>
  typeof value === "string" && (METHODS as readonly string[]).includes(value);

/** A coupon: capital letters, digits, dash and underscore, at most 20. Empty becomes null. */
export function cleanPromo(value: unknown): string | null {
  const code = toPromoCode(typeof value === "string" ? value : "");
  return code === "" ? null : code;
}

/** Returns clean lines, or null when anything is wrong (so the whole request is refused). */
export function cleanLines(value: unknown): QuoteLineInput[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_LINES)
    return null;
  const seen = new Set<string>();
  const clean: QuoteLineInput[] = [];
  for (const raw of value) {
    if (typeof raw !== "object" || raw === null) return null;
    const { productId, variantId, quantity } = raw as Record<string, unknown>;
    if (!isId(productId)) return null;
    if (variantId !== undefined && !isId(variantId)) return null;
    if (
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_QUANTITY
    )
      return null;
    const key = `${productId}::${variantId ?? ""}`;
    if (seen.has(key)) return null; // the same line twice is a mistake or an attack
    seen.add(key);
    clean.push({ productId, variantId, quantity });
  }
  return clean;
}

/** A bank account number is exactly 10 digits. Anything else is never shown or copied. */
export const isAccountNumber = (value: unknown): value is string =>
  typeof value === "string" && /^\d{10}$/.test(value);

/** A USSD code starts with *, holds only digits and *, and ends with #. */
export const isUssdCode = (value: unknown): value is string =>
  typeof value === "string" && /^\*[0-9*]{2,40}#$/.test(value);

/** Plain text for display, with invisible and control characters removed. */
export const cleanLabel = (value: unknown, max = 80): string =>
  cleanSingleLine(typeof value === "string" ? value : "", max);

/** A whole number of naira that is safe to show and to copy. */
export const isMoney = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  Number.isInteger(value) &&
  value >= 0 &&
  value <= 100_000_000;
