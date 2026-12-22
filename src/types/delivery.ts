/**
 * ordered   : payment received
 * packing   : being packed
 * shipped   : on a plane or ship, still travelling to us or to the city
 * in_transit: with the rider, on the road to the customer
 * delivered : handed over
 */
export type DeliveryStage =
  | "ordered"
  | "packing"
  | "shipped"
  | "in_transit"
  | "delivered";

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Place extends LatLng {
  name: string;
}

export interface Rider {
  name: string;
  phone: string;
}

export interface OrderItem {
  productId?: string; // needed to review the item after delivery
  variantId?: string;
  name: string;
  brand: string;
  quantity: number;
  unitPrice: number; // naira, the price paid for one
}

export interface DeliveryAddress {
  fullName: string;
  lines: string[];
  phone: string;
}

/** Only the card type and last 4 digits are ever kept. Never the full card number. */
export interface PaymentSummary {
  brand: string; // e.g. "Mastercard"
  last4: string;
}

/** The fixed facts about an order. They do not change while the package moves. */
export interface TrackedOrder {
  id: string;
  trackingId: string;
  items: OrderItem[];
  discount: number; // naira taken off, 0 if none
  discountLabel?: string; // e.g. the promo code used
  shippingFee: number; // naira
  shippingMethod: string;
  freight: "air" | "sea";
  address: DeliveryAddress;
  payment: PaymentSummary;
  pickup: Place;
  dropoff: Place;
  route: LatLng[]; // the road the rider will take, store to dropoff
  rider: Rider;
  /** ISO time the delivery is expected by. Decided by the backend. Missing means not known yet. */
  estimatedDelivery?: string;
}

/** What is true about the package right now. This is what the backend will send live. */
export interface TrackingSnapshot {
  orderId: string;
  stage: DeliveryStage;
  /** True once the customer has entered the code or scanned the QR. */
  confirmed: boolean;
  /**
   * The rider's GPS point. Null unless the rider is within LIVE_VIEW_MINUTES of the customer.
   * The real backend must also withhold it until then: hiding it in the page is not protection.
   */
  position: LatLng | null;
  /** ISO time each stage was reached. */
  reachedAt: Partial<Record<DeliveryStage, string>>;
  etaMinutes: number | null;
}

export interface OrderTracking {
  order: TrackedOrder;
  snapshot: TrackingSnapshot;
}

export type ConfirmResult =
  | { ok: true }
  | {
      ok: false;
      reason: "invalid" | "locked" | "not_arrived";
      attemptsLeft?: number;
    };
