// The shapes the checkout and the payment service share.
// No full card number, CVV or PIN appears anywhere in this file, on purpose:
// card details are typed on Paystack's own page, never in this app.

export type PaymentMethodKind = "transfer" | "card" | "ussd";

/** What we may keep about a saved card. Never the full number. */
export interface SavedCard {
  id: string;
  brand: string; // e.g. "Mastercard"
  last4: string; // 4 digits
  expiry: string; // "MM/YY"
}

/** One thing the shopper wants to buy. Only ids and a quantity go to the server, never a price. */
export interface QuoteLineInput {
  productId: string;
  variantId?: string;
  quantity: number;
}

export interface QuoteLine {
  productId: string;
  variantId?: string;
  name: string;
  brand: string;
  optionsText: string; // e.g. "Size 42 · Black", empty when there are no options
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

/** The price the SERVER works out. The checkout shows this, never its own sums. */
export interface Quote {
  lines: QuoteLine[];
  subtotal: number;
  discount: number;
  promoCode: string | null;
  delivery: number;
  total: number;
  itemCount: number;
  issuedAt: string; // ISO
  invoiceNumber: string; // e.g. "IN-48213"
}

export type PromoCheck =
  | { ok: true; code: string }
  | { ok: false; message: string };

export type QuoteResult =
  | { ok: true; quote: Quote; promoMessage?: string }
  | { ok: false; reason: "empty" | "invalid" | "network"; message: string };

export interface TransferDetails {
  kind: "transfer";
  paymentId: string;
  bankName: string;
  accountName: string;
  accountNumber: string; // 10 digits
  amount: number; // naira, exact
  expiresAt: string; // ISO. The account only works until then.
  isDemo: boolean;
}

export interface UssdBank {
  id: string;
  name: string;
}

export interface UssdDetails {
  kind: "ussd";
  paymentId: string;
  bankName: string;
  code: string; // e.g. *000*00*12345#
  amount: number;
  expiresAt: string;
  isDemo: boolean;
}

export type PaymentFailReason =
  | "declined"
  | "expired"
  | "not_received"
  | "price_changed"
  | "too_many_attempts"
  | "network"
  | "invalid";

export type PaymentStatus =
  | { status: "pending" }
  | { status: "success"; orderId: string }
  | { status: "failed"; reason: PaymentFailReason; message: string };

export type StartResult<T> =
  | { ok: true; details: T }
  | { ok: false; reason: PaymentFailReason; message: string };

export interface PayRequest {
  lines: QuoteLineInput[];
  promoCode: string | null;
  addressId: string;
  /** The total the shopper was shown. If the server's total differs, nothing is charged. */
  expectedTotal: number;
  /** One per press of Pay. A repeated request with the same key never charges twice. */
  idempotencyKey: string;
  consent: boolean;
}
