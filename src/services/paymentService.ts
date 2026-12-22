// ═════════════════════════════════════════════════════════════════════════════
// PAYMENT SERVICE. The ONLY file the checkout talks to for prices, coupons and payments.
// It runs on demo data and pretends to be the server. In the real app every function here is a
// request to a Supabase Edge Function, and Paystack does the real work:
//
//   getQuote            -> a server function that re-prices the cart from the database
//   startTransfer       -> Paystack "dedicated virtual account" (or a charge with bank_transfer)
//   startUssd           -> Paystack charge with the ussd option
//   startCard           -> Paystack Transaction Initialize, opened with Paystack Popup/redirect
//   verifyPayment       -> reads the payment row that the Paystack WEBHOOK wrote. The browser can
//                          never mark a payment as paid. Check the webhook's signature (x-paystack-signature).
//   createOrderFromPaid -> runs on the server, once, when the webhook arrives (idempotent)
//
// SAFETY RULES this file follows (keep them when the real backend replaces it):
//  1. The browser sends ids and quantities, never prices. The server prices everything.
//  2. The browser sends the total it was shown. If the server's total differs, nothing is charged.
//  3. Every Pay press carries an idempotency key. The same key can never charge or order twice.
//  4. Card numbers, CVV and PINs never reach this app. Cards are typed on Paystack's page.
//  5. Every input is cleaned and checked again here (paymentValidation.ts).
//  6. Too many attempts in a short time are refused.
//
// Not secure, not shared: the data exists only in this browser. Never ship it to customers.
// ═════════════════════════════════════════════════════════════════════════════
import { products } from "../Components/products/products";
import { makeCartLine } from "../types/cart";
import { getVariationConfig } from "../data/productVariations";
import { toCartVariant } from "../data/variantUtils";
import { creditHelpfulReviews } from "./reviewService";
import { BRAND_NAME } from "../data/brand";
import { DEMO_LOGISTICS } from "../data/demoDeliveries";
import { TRANSFER_WINDOW_MINUTES } from "../data/checkoutLegal";
import { DELIVERY_FEE, findPromo } from "../Pages/cart/cartUtils";
import { demoServer } from "../demo/demoServer";
import { registerPaidOrder } from "./deliveryService";
import { getDemoOutcome } from "./paymentDemo";
import {
  cleanLabel,
  cleanLines,
  cleanPromo,
  isId,
  isIdempotencyKey,
  isMoney,
} from "./paymentValidation";
import type { TrackedOrder } from "../types/delivery";
import type { Address } from "../Pages/profile/AccountContext";
import type {
  PayRequest,
  PaymentFailReason,
  PaymentStatus,
  PromoCheck,
  Quote,
  QuoteLine,
  QuoteLineInput,
  QuoteResult,
  SavedCard,
  StartResult,
  TransferDetails,
  UssdBank,
  UssdDetails,
} from "../types/payment";

/** Who is paying. In the real app the server reads this from the sign-in session, not from the page. */
export interface Payer {
  userId: string;
}

const NETWORK_DELAY_MS = 400;
const VERIFY_DELAY_MS = 2500; // how long the pretend bank takes to answer
const WINDOW_MS = TRANSFER_WINDOW_MINUTES * 60_000;
const ATTEMPT_LIMIT = 8; // payment starts allowed...
const ATTEMPT_WINDOW_MS = 10 * 60_000; // ...in this many minutes
const SINGLE_USE_PROMOS = new Set(["WELCOME500"]); // demo rule: one use per account

const later = <T>(value: T, ms = NETWORK_DELAY_MS): Promise<T> =>
  new Promise((resolve) => window.setTimeout(() => resolve(value), ms));

const NETWORK_ERROR = "We couldn’t connect right now. Check your internet connection and try again.";

// ── Small helpers ────────────────────────────────────────────────────────────
function randomDigits(count: number): string {
  const bytes = new Uint32Array(count);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (n) => String(n % 10)).join("");
}

function randomCode(count: number): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I, easy to read out
  const bytes = new Uint32Array(count);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (n) => alphabet[n % alphabet.length]).join("");
}

// ── Prices and coupons (the server's job) ────────────────────────────────────
const usedKey = (userId: string) => `fimba.demo.usedPromos.${userId}`;

function usedPromos(userId: string): string[] {
  try {
    const list: unknown = JSON.parse(
      window.localStorage.getItem(usedKey(userId)) ?? "[]",
    );
    return Array.isArray(list)
      ? list.filter((c): c is string => typeof c === "string")
      : [];
  } catch {
    return [];
  }
}

function markPromoUsed(userId: string, code: string) {
  if (!SINGLE_USE_PROMOS.has(code)) return;
  try {
    window.localStorage.setItem(
      usedKey(userId),
      JSON.stringify([...new Set([...usedPromos(userId), code])]),
    );
  } catch {
    /* demo storage can be unavailable */
  }
}

function checkPromo(code: string | null, userId: string): PromoCheck | null {
  if (code === null) return null;
  if (!findPromo(code)) return { ok: false, message: "This code isn’t valid." };
  if (SINGLE_USE_PROMOS.has(code) && usedPromos(userId).includes(code))
    return { ok: false, message: "You have already used this code." };
  return { ok: true, code };
}

/** Prices every line from the catalogue. Returns null if a product or option does not exist. */
function priceLines(
  inputs: QuoteLineInput[],
): { lines: QuoteLine[]; error?: string } {
  const lines: QuoteLine[] = [];
  for (const input of inputs) {
    const product = products.find((p) => p.id === input.productId);
    if (!product || (product.status ?? "active") !== "active")
      return { lines, error: "An item in your cart is no longer available." };

    let built;
    if (input.variantId) {
      const config = getVariationConfig(product.id);
      const variant = config?.variants.find((v) => v.id === input.variantId);
      if (!config || !variant)
        return { lines, error: `${product.name} is no longer available in that option.` };
      built = makeCartLine(product, input.quantity, "server", toCartVariant(config.variations, variant));
    } else {
      if (product.hasVariants)
        return { lines, error: `Choose an option for ${product.name}.` };
      built = makeCartLine(product, input.quantity, "server");
    }
    if (built.stock <= 0)
      return { lines, error: `${product.name} is out of stock.` };
    if (input.quantity > built.stock)
      return { lines, error: `Only ${built.stock} left of ${product.name}.` };

    lines.push({
      productId: product.id,
      variantId: input.variantId,
      name: cleanLabel(product.name, 120),
      brand: cleanLabel(product.brand ?? BRAND_NAME, 60),
      optionsText: (built.variantOptions ?? []).map((o) => cleanLabel(o.value, 30)).join(" · "),
      quantity: input.quantity,
      unitPrice: built.price,
      lineTotal: built.price * input.quantity,
    });
  }
  return { lines };
}

const invoiceNumbers = new Map<string, string>();
function invoiceNumberFor(userId: string) {
  let n = invoiceNumbers.get(userId);
  if (!n) {
    n = `IN-${randomDigits(5)}`;
    invoiceNumbers.set(userId, n);
  }
  return n;
}

function buildQuote(
  lines: QuoteLine[],
  promo: PromoCheck | null,
  payer: Payer,
): Quote {
  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  let discount = 0;
  let promoCode: string | null = null;
  if (promo?.ok) {
    const rule = findPromo(promo.code);
    if (rule) {
      discount = rule.type === "percent" ? Math.round((subtotal * rule.value) / 100) : rule.value;
      discount = Math.min(discount, subtotal);
      promoCode = promo.code;
    }
  }
  const delivery = lines.length > 0 ? DELIVERY_FEE : 0;
  return {
    lines,
    subtotal,
    discount,
    promoCode,
    delivery,
    total: subtotal - discount + delivery,
    itemCount: lines.reduce((sum, l) => sum + l.quantity, 0),
    issuedAt: new Date().toISOString(),
    invoiceNumber: invoiceNumberFor(payer.userId),
  };
}

/** Prices the cart. A coupon that is wrong or used up is left out and explained, never silently applied. */
export async function getQuote(
  rawLines: unknown,
  rawPromo: unknown,
  payer: Payer,
): Promise<QuoteResult> {
  const lines = cleanLines(rawLines);
  if (!lines)
    return later({ ok: false, reason: "empty", message: "Your cart is empty or has an item we can’t read." });
  const priced = priceLines(lines);
  if (priced.error)
    return later({ ok: false, reason: "invalid", message: priced.error });

  const promo = checkPromo(cleanPromo(rawPromo), payer.userId);
  const quote = buildQuote(priced.lines, promo, payer);
  return later({
    ok: true,
    quote,
    promoMessage: promo && !promo.ok ? promo.message : undefined,
  });
}

/** Checks one coupon on its own, for the coupon box. */
export async function checkCoupon(rawCode: unknown, payer: Payer): Promise<PromoCheck> {
  const code = cleanPromo(rawCode);
  if (code === null) return later({ ok: false, message: "Enter a coupon code." });
  return later(checkPromo(code, payer.userId) ?? { ok: false, message: "Enter a coupon code." });
}

// ── Saved cards and banks ────────────────────────────────────────────────────
// Only the type and last 4 digits are ever kept. The real list comes from Paystack's
// authorization codes, stored on the server. The browser never holds a card number.
const DEMO_CARDS: SavedCard[] = [
  { id: "card_demo_1", brand: "Mastercard", last4: "8237", expiry: "09/28" },
];

export async function listSavedCards(): Promise<SavedCard[]> {
  return later(DEMO_CARDS.map((c) => ({ ...c })));
}

const USSD_BANKS: UssdBank[] = [
  { id: "demo-a", name: "Demo Bank A" },
  { id: "demo-b", name: "Demo Bank B" },
  { id: "demo-c", name: "Demo Bank C" },
];

export async function listUssdBanks(): Promise<UssdBank[]> {
  return later(USSD_BANKS.map((b) => ({ ...b })));
}

// ── Payment sessions ─────────────────────────────────────────────────────────
type Method = "transfer" | "card" | "ussd";

interface Session {
  id: string;
  userId: string;
  method: Method;
  quote: Quote;
  address: Address;
  promoCode: string | null;
  expiresAt: number;
  startedAt: number;
  /** Transfer and USSD: when the shopper said "I've sent it". Card: when the card was charged. */
  checkedFrom: number | null;
  payment: { brand: string; last4: string };
  result: PaymentStatus | null;
}

const sessions = new Map<string, Session>();
const byKey = new Map<string, string>(); // idempotency key -> payment id
const attempts = new Map<string, number[]>(); // user id -> start times

const fail = (reason: PaymentFailReason, message: string) =>
  ({ ok: false, reason, message }) as const;

function tooManyAttempts(userId: string): boolean {
  const now = Date.now();
  const recent = (attempts.get(userId) ?? []).filter((t) => now - t < ATTEMPT_WINDOW_MS);
  if (recent.length >= ATTEMPT_LIMIT) {
    attempts.set(userId, recent);
    return true;
  }
  attempts.set(userId, [...recent, now]);
  return false;
}

/** Everything every payment method must pass before anything is created. */
function prepare(
  request: PayRequest,
  payer: Payer,
): { ok: true; session: Omit<Session, "id" | "method" | "expiresAt" | "payment" | "startedAt" | "checkedFrom" | "result"> } | { ok: false; reason: PaymentFailReason; message: string } {
  if (!request || typeof request !== "object")
    return fail("invalid", "Something went wrong. Please try again.");
  if (request.consent !== true)
    return fail("invalid", "Please agree to the policies to continue.");
  if (!isIdempotencyKey(request.idempotencyKey) || !isId(request.addressId) || !isMoney(request.expectedTotal))
    return fail("invalid", "Something went wrong. Please try again.");

  const lines = cleanLines(request.lines);
  if (!lines) return fail("invalid", "Your cart has an item we can’t read.");

  const address = demoServer
    .getAccount(payer.userId)
    .addresses.find((a) => a.id === request.addressId);
  if (!address) return fail("invalid", "Choose a delivery address to continue.");

  const priced = priceLines(lines);
  if (priced.error) return fail("invalid", priced.error);

  const code = cleanPromo(request.promoCode);
  const promo = checkPromo(code, payer.userId);
  if (promo && !promo.ok) return fail("invalid", promo.message);

  const quote = buildQuote(priced.lines, promo, payer);
  if (quote.total !== request.expectedTotal)
    return fail("price_changed", "The price changed while you were checking out. Please review the new total.");
  if (quote.total <= 0) return fail("invalid", "There is nothing to pay.");

  return { ok: true, session: { userId: payer.userId, quote, address, promoCode: quote.promoCode } };
}

/** Same key twice returns the same session, so a double tap or a retry never creates a second charge. */
function existing(request: PayRequest, payer: Payer, method: Method): Session | null {
  const id = isIdempotencyKey(request?.idempotencyKey) ? byKey.get(request.idempotencyKey) : undefined;
  const session = id ? sessions.get(id) : undefined;
  // A repeated key only counts if it is the same payment: same method, total and address
  return session &&
    session.userId === payer.userId &&
    session.method === method &&
    session.quote.total === request.expectedTotal &&
    session.address.id === request.addressId
    ? session
    : null;
}

function open(
  request: PayRequest,
  payer: Payer,
  method: Method,
  payment: { brand: string; last4: string },
):
  | { ok: true; session: Session; reused: boolean }
  | { ok: false; reason: PaymentFailReason; message: string } {
  const again = existing(request, payer, method);
  if (again) return { ok: true, session: again, reused: true };
  if (tooManyAttempts(payer.userId))
    return fail("too_many_attempts", "Too many payment attempts. Please wait a few minutes and try again.");
  const checked = prepare(request, payer);
  if (!checked.ok) return checked;
  const now = Date.now();
  const session: Session = {
    ...checked.session,
    id: `pay_${randomCode(12)}`,
    method,
    startedAt: now,
    expiresAt: now + WINDOW_MS,
    checkedFrom: null,
    payment,
    result: null,
  };
  sessions.set(session.id, session);
  byKey.set(request.idempotencyKey, session.id);
  return { ok: true, session, reused: false };
}

export async function startTransfer(
  request: PayRequest,
  payer: Payer,
): Promise<StartResult<TransferDetails>> {
  const opened = open(request, payer, "transfer", { brand: "Bank transfer", last4: "" });
  if (!opened.ok) return later(opened);
  const { session } = opened;
  return later({
    ok: true,
    details: {
      kind: "transfer",
      paymentId: session.id,
      // DEMO account. A real one comes from Paystack and is made for this order only.
      bankName: "Demo Bank (test only)",
      accountName: `${BRAND_NAME} DEMO`,
      accountNumber: `9${randomDigits(9)}`,
      amount: session.quote.total,
      expiresAt: new Date(session.expiresAt).toISOString(),
      isDemo: true,
    },
  });
}

export async function startUssd(
  request: PayRequest,
  bankId: unknown,
  payer: Payer,
): Promise<StartResult<UssdDetails>> {
  const bank = USSD_BANKS.find((b) => b.id === bankId);
  if (!bank) return later(fail("invalid", "Choose your bank to continue."));
  const opened = open(request, payer, "ussd", { brand: "USSD", last4: "" });
  if (!opened.ok) return later(opened);
  const { session } = opened;
  return later({
    ok: true,
    details: {
      kind: "ussd",
      paymentId: session.id,
      bankName: bank.name,
      // DEMO code. A real one comes from Paystack and only works for this payment.
      code: `*000*00*${randomDigits(6)}#`,
      amount: session.quote.total,
      expiresAt: new Date(session.expiresAt).toISOString(),
      isDemo: true,
    },
  });
}

/** `cardId` is a saved card's id, or "new" for a card typed on Paystack's own page. */
export async function startCard(
  request: PayRequest,
  cardId: unknown,
  payer: Payer,
): Promise<StartResult<{ paymentId: string }>> {
  let payment = { brand: "Card", last4: "" };
  if (cardId !== "new") {
    const card = DEMO_CARDS.find((c) => c.id === cardId);
    if (!card) return later(fail("invalid", "Choose a card to continue."));
    payment = { brand: card.brand, last4: card.last4 };
  }
  const opened = open(request, payer, "card", payment);
  if (!opened.ok) return later(opened);
  const { session, reused } = opened;
  if (!reused) session.checkedFrom = Date.now(); // the pretend card is charged now
  return later({ ok: true, details: { paymentId: session.id } });
}

/** Transfer and USSD: the shopper says they have paid. The real server just checks again at once. */
export async function notifyPaid(paymentId: unknown, payer: Payer): Promise<void> {
  const session = isId(paymentId) ? sessions.get(paymentId) : undefined;
  if (session && session.userId === payer.userId && session.method !== "card" && session.checkedFrom === null)
    session.checkedFrom = Date.now();
  await later(undefined, 150);
}

function finish(session: Session): PaymentStatus {
  if (session.result) return session.result;

  // A transfer that nobody said they sent is simply waiting, until its window closes.
  if (session.checkedFrom === null) {
    if (Date.now() > session.expiresAt)
      session.result = {
        status: "failed",
        reason: "expired",
        message: "The time to pay ran out. If you already sent money, don’t send it again: contact us with your order details.",
      };
    return session.result ?? { status: "pending" };
  }
  if (Date.now() - session.checkedFrom < VERIFY_DELAY_MS) return { status: "pending" };

  const outcome = getDemoOutcome();
  if (outcome === "success") {
    const orderId = createOrder(session);
    if (session.promoCode) markPromoUsed(session.userId, session.promoCode);
    invoiceNumbers.delete(session.userId);
    session.result = { status: "success", orderId };
  } else if (outcome === "not_received" && session.method !== "card") {
    session.result = {
      status: "failed",
      reason: "not_received",
      message: "We haven’t received your payment yet. If you already sent it, don’t send it again: wait a few minutes or contact us.",
    };
  } else {
    session.result = {
      status: "failed",
      reason: "declined",
      message: "The payment didn’t go through. You haven’t been charged. Try again or use another payment method.",
    };
  }
  return session.result;
}

export async function verifyPayment(paymentId: unknown, payer: Payer): Promise<PaymentStatus> {
  const session = isId(paymentId) ? sessions.get(paymentId) : undefined;
  if (!session || session.userId !== payer.userId)
    return later({ status: "failed", reason: "invalid", message: "We couldn’t find this payment. Please start again." });
  return later(finish(session));
}

/** The shopper chose another method before paying. The unused payment is closed. */
export async function cancelPayment(paymentId: unknown, payer: Payer): Promise<void> {
  const session = isId(paymentId) ? sessions.get(paymentId) : undefined;
  if (session && session.userId === payer.userId && session.checkedFrom === null && !session.result) {
    sessions.delete(session.id);
    for (const [key, id] of byKey) if (id === session.id) byKey.delete(key);
  }
  await later(undefined, 100);
}

// ── Making the order (server side, once per payment) ─────────────────────────
function newOrderId(): string {
  return `FG-${1100 + Number(randomDigits(4))}`;
}

function createOrder(session: Session): string {
  const { quote, address } = session;
  const placeLines = [
    cleanLabel(address.street, 120),
    cleanLabel(address.extra, 80),
    `${cleanLabel(address.area, 60)}, ${cleanLabel(address.city, 60)}`,
    cleanLabel(address.state, 60),
  ].filter(Boolean);

  const order: TrackedOrder = {
    ...DEMO_LOGISTICS,
    id: "",
    trackingId: `QK-${randomCode(8)}`,
    items: quote.lines.map((l) => ({
      productId: l.productId,
      variantId: l.variantId,
      name: l.optionsText ? `${l.name}, ${l.optionsText}` : l.name,
      brand: l.brand,
      quantity: l.quantity,
      unitPrice: l.unitPrice,
    })),
    discount: quote.discount,
    discountLabel: quote.promoCode ?? undefined,
    shippingFee: quote.delivery,
    shippingMethod: "Standard delivery",
    freight: "air",
    address: {
      fullName: cleanLabel(address.fullName, 80),
      lines: placeLines,
      phone: cleanLabel(address.phone, 20),
    },
    payment: session.payment,
    estimatedDelivery: new Date(Date.now() + 3 * 86_400_000).toISOString(), // demo: 3 days
  };
  // An id that is already taken is never reused: try a new one
  for (let tries = 0; tries < 10; tries++) {
    order.id = newOrderId();
    if (registerPaidOrder(order)) {
      creditHelpfulReviews(session.userId, quote.lines.map((l) => l.productId));
      return order.id;
    }
  }
  throw new Error("Could not create an order id");
}

export { NETWORK_ERROR };
