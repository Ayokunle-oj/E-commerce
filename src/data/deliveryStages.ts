import type {
  DeliveryStage,
  OrderItem,
  TrackedOrder,
  TrackingSnapshot,
} from "../types/delivery";

/** The live map opens only when the rider is this close (in minutes). It keeps riders safe. */
export const LIVE_VIEW_MINUTES = 10;

export const DELIVERY_STAGES: readonly { key: DeliveryStage; label: string }[] =
  [
    { key: "ordered", label: "Ordered" },
    { key: "packing", label: "Packing" },
    { key: "shipped", label: "Shipped" },
    { key: "in_transit", label: "In transit" },
    { key: "delivered", label: "Delivered" },
  ];

export const stageIndex = (stage: DeliveryStage) =>
  DELIVERY_STAGES.findIndex((s) => s.key === stage);

/** True when the package is at the door but the customer has not confirmed yet. */
export const awaitsConfirmation = (s: TrackingSnapshot) =>
  s.stage === "delivered" && !s.confirmed;

// One place for the money maths, so the card, the page and the receipt always agree.
export const lineTotal = (item: OrderItem) => item.unitPrice * item.quantity;
export const subtotalOf = (order: TrackedOrder) =>
  order.items.reduce((sum, item) => sum + lineTotal(item), 0);
export const totalOf = (order: TrackedOrder) =>
  Math.max(0, subtotalOf(order) - order.discount) + order.shippingFee;
export const itemCountOf = (order: TrackedOrder) =>
  order.items.reduce((sum, item) => sum + item.quantity, 0);

/** Short text for lists, e.g. "Navy backpack + 1 more". */
export function itemsSummary(order: TrackedOrder) {
  const [first, ...rest] = order.items;
  if (!first) return "";
  return rest.length === 0 ? first.name : `${first.name} + ${rest.length} more`;
}

export function describeStatus(s: TrackingSnapshot): {
  text: string;
  tone: "neutral" | "info" | "success" | "warning";
} {
  switch (s.stage) {
    case "ordered":
      return { text: "Order confirmed", tone: "neutral" };
    case "packing":
      return { text: "Being packed", tone: "neutral" };
    case "shipped":
      return { text: "Shipped", tone: "info" };
    case "in_transit":
      return {
        text:
          s.etaMinutes !== null
            ? `In transit · about ${s.etaMinutes} min`
            : "In transit",
        tone: "info",
      };
    case "delivered":
      return s.confirmed
        ? { text: "Delivered", tone: "success" }
        : { text: "Arrived · confirm delivery", tone: "warning" };
  }
}
