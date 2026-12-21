// The ONLY file the delivery pages talk to for data. It runs on demo data and a simulated rider.
// To connect the real backend, keep these function names and signatures and replace the bodies:
//   fetchOrders / fetchTracking  -> read the orders and tracking rows from Supabase
//   watchTracking                -> subscribe to Supabase Realtime (the rider's phone writes the GPS point)
//   confirmDelivery              -> call a server function that checks the code (never compare in the browser)

import {
  DEMO_DELIVERIES,
  DEMO_DELIVERY_CODES,
  type DemoDelivery,
} from "../data/demoDeliveries";
import { LIVE_VIEW_MINUTES } from "../data/deliveryStages";
import type {
  ConfirmResult,
  DeliveryStage,
  LatLng,
  OrderTracking,
  TrackedOrder,
  TrackingSnapshot,
} from "../types/delivery";

const RIDE_MS = 90_000; // the simulated ride lasts 90 seconds so it can be watched
const PRETEND_RIDE_MIN = 12; // what the ETA text pretends the ride takes
const MAX_ATTEMPTS = 5;
const NETWORK_DELAY_MS = 200;

const rideStart = new Map<string, number>();
const confirmed = new Set<string>();
const attempts = new Map<string, number>();

for (const d of DEMO_DELIVERIES) {
  if (d.live) rideStart.set(d.order.id, Date.now()); // the ride starts when the app loads
  if (d.confirmed) confirmed.add(d.order.id);
}

// ── New orders (demo) ───────────────────────────────────────────────────────
// After a payment is confirmed the payment service calls registerPaidOrder. In the real app the
// payment webhook creates the order row on the server and this function disappears.
// The orders are kept in this browser so a page refresh does not lose them.
const PAID_KEY = "fimba.demo.paidOrders";
const PAID_MAX = 20;

interface StoredPaid {
  order: TrackedOrder;
  orderedAt: string;
}

const looksLikeOrder = (o: unknown): o is TrackedOrder => {
  if (typeof o !== "object" || o === null) return false;
  const x = o as Partial<TrackedOrder>;
  return (
    typeof x.id === "string" &&
    typeof x.trackingId === "string" &&
    Array.isArray(x.items) &&
    typeof x.address === "object" &&
    x.address !== null &&
    typeof x.payment === "object" &&
    x.payment !== null
  );
};

function readPaid(): StoredPaid[] {
  try {
    const raw = window.localStorage.getItem(PAID_KEY);
    const list: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(list)) return [];
    return list.filter(
      (entry): entry is StoredPaid =>
        typeof entry === "object" &&
        entry !== null &&
        typeof (entry as StoredPaid).orderedAt === "string" &&
        looksLikeOrder((entry as StoredPaid).order),
    );
  } catch {
    return [];
  }
}

const asDelivery = ({ order, orderedAt }: StoredPaid): DemoDelivery => ({
  order,
  live: false,
  baseStage: "ordered",
  history: { ordered: orderedAt },
  confirmed: false,
});

for (const entry of readPaid()) {
  if (!DEMO_DELIVERIES.some((d) => d.order.id === entry.order.id))
    DEMO_DELIVERIES.unshift(asDelivery(entry));
}

/** Adds a freshly paid order. The package starts at the "Ordered" stage. False if the id is taken. */
export function registerPaidOrder(order: TrackedOrder): boolean {
  if (DEMO_DELIVERIES.some((d) => d.order.id === order.id)) return false;
  const entry: StoredPaid = { order, orderedAt: new Date().toISOString() };
  DEMO_DELIVERIES.unshift(asDelivery(entry));
  try {
    window.localStorage.setItem(
      PAID_KEY,
      JSON.stringify([entry, ...readPaid()].slice(0, PAID_MAX)),
    );
  } catch {
    /* storage can be unavailable; the order then lasts until the page is refreshed */
  }
  return true;
}

const later = <T>(value: T): Promise<T> =>
  new Promise((resolve) =>
    window.setTimeout(() => resolve(value), NETWORK_DELAY_MS),
  );

const find = (orderId: string): DemoDelivery | undefined =>
  DEMO_DELIVERIES.find((d) => d.order.id === orderId);

// Distance in degrees is good enough to share a short demo route out by length.
function pointAlong(route: LatLng[], fraction: number): LatLng {
  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < route.length; i++) {
    const len = Math.hypot(
      route[i].lat - route[i - 1].lat,
      route[i].lng - route[i - 1].lng,
    );
    lengths.push(len);
    total += len;
  }
  let target = Math.min(Math.max(fraction, 0), 1) * total;
  for (let i = 0; i < lengths.length; i++) {
    if (target <= lengths[i] || i === lengths.length - 1) {
      const t = lengths[i] === 0 ? 0 : Math.min(target / lengths[i], 1);
      return {
        lat: route[i].lat + (route[i + 1].lat - route[i].lat) * t,
        lng: route[i].lng + (route[i + 1].lng - route[i].lng) * t,
      };
    }
    target -= lengths[i];
  }
  return route[route.length - 1];
}

function snapshotOf(d: DemoDelivery): TrackingSnapshot {
  const id = d.order.id;
  const isConfirmed = confirmed.has(id);
  const reachedAt: Partial<Record<DeliveryStage, string>> = { ...d.history };

  if (d.live) {
    const start = rideStart.get(id) ?? Date.now();
    const progress = Math.min(Math.max((Date.now() - start) / RIDE_MS, 0), 1);
    const arrived = progress >= 1;
    const eta = arrived
      ? null
      : Math.max(1, Math.ceil((1 - progress) * PRETEND_RIDE_MIN));
    reachedAt.in_transit = new Date(start).toISOString();
    if (arrived) reachedAt.delivered = new Date(start + RIDE_MS).toISOString();
    return {
      orderId: id,
      stage: arrived ? "delivered" : "in_transit",
      confirmed: isConfirmed,
      // Safety rule: the rider's position is only given out in the last LIVE_VIEW_MINUTES.
      position:
        !arrived && eta !== null && eta <= LIVE_VIEW_MINUTES
          ? pointAlong(d.order.route, progress)
          : null,
      reachedAt,
      etaMinutes: eta,
    };
  }

  return {
    orderId: id,
    stage: d.baseStage,
    confirmed: isConfirmed,
    position: null, // never shown for a package that is not with a rider
    reachedAt,
    etaMinutes: null,
  };
}

export async function fetchOrders(): Promise<OrderTracking[]> {
  return later(
    DEMO_DELIVERIES.map((d) => ({ order: d.order, snapshot: snapshotOf(d) })),
  );
}

export async function fetchOrder(
  orderId: string,
): Promise<TrackedOrder | null> {
  return later(find(orderId)?.order ?? null);
}

export async function fetchTracking(
  orderId: string,
): Promise<TrackingSnapshot | null> {
  const d = find(orderId);
  return later(d ? snapshotOf(d) : null);
}

/** Calls onUpdate every second with the latest position. Returns a function that stops it. */
export function watchTracking(
  orderId: string,
  onUpdate: (snapshot: TrackingSnapshot) => void,
): () => void {
  const d = find(orderId);
  if (!d || !d.live) return () => {};
  const timer = window.setInterval(() => {
    const snapshot = snapshotOf(d);
    onUpdate(snapshot);
    if (snapshot.stage === "delivered") window.clearInterval(timer);
  }, 1000);
  return () => window.clearInterval(timer);
}

/** Cleans what the customer typed or the QR contained before it is compared. */
export const cleanCode = (raw: string) =>
  raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "")
    .slice(0, 24);

export async function confirmDelivery(
  orderId: string,
  rawCode: string,
): Promise<ConfirmResult> {
  const d = find(orderId);
  if (!d || snapshotOf(d).stage !== "delivered")
    return later({ ok: false, reason: "not_arrived" });
  if (confirmed.has(orderId)) return later({ ok: true });

  const used = attempts.get(orderId) ?? 0;
  if (used >= MAX_ATTEMPTS) return later({ ok: false, reason: "locked" });

  const code = cleanCode(rawCode);
  if (code !== "" && code === DEMO_DELIVERY_CODES[orderId]) {
    confirmed.add(orderId);
    return later({ ok: true });
  }
  attempts.set(orderId, used + 1);
  return later({
    ok: false,
    reason: "invalid",
    attemptsLeft: MAX_ATTEMPTS - used - 1,
  });
}

/** Demo only: lets the page show the sample code so the flow can be tested. Delete with the demo. */
export const getDemoCode = (orderId: string): string | undefined =>
  DEMO_DELIVERY_CODES[orderId];
