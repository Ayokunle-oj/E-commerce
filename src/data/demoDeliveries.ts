// SAMPLE orders for the delivery pages. Nothing here is a real order, person or place.
// The coordinates are rough points near Iwo, placed by hand for the demo.
// Replace with the customer's real orders and the rider's real GPS from the backend.

import type {
  DeliveryAddress,
  DeliveryStage,
  LatLng,
  PaymentSummary,
  TrackedOrder,
} from "../types/delivery";

const store = { name: "Fimba Stores pickup point", lat: 7.6296, lng: 4.1968 };
const hostel = {
  name: "Bowen University hostel gate",
  lat: 7.6342,
  lng: 4.1786,
};

const route: LatLng[] = [
  { lat: 7.6296, lng: 4.1968 },
  { lat: 7.6301, lng: 4.1941 },
  { lat: 7.6312, lng: 4.1915 },
  { lat: 7.6309, lng: 4.1882 },
  { lat: 7.6318, lng: 4.1851 },
  { lat: 7.6327, lng: 4.1827 },
  { lat: 7.6335, lng: 4.1809 },
  { lat: 7.6342, lng: 4.1786 },
];

const rider = { name: "Tunde A.", phone: "+2348000000000" };
const address: DeliveryAddress = {
  fullName: "Demo Customer",
  lines: ["Block B, Room 214", "Bowen University, Iwo", "Osun State"],
  phone: "+234 800 000 0000",
};
const payment: PaymentSummary = { brand: "Mastercard", last4: "8237" };
const hoursAgo = (h: number) =>
  new Date(Date.now() - h * 3_600_000).toISOString();

export interface DemoDelivery {
  order: TrackedOrder;
  /** Moves by itself along the route (simulated rider). */
  live: boolean;
  /** For orders that do not move: the stage they sit at. */
  baseStage: DeliveryStage;
  /** Times for the stages already reached when the page loads. */
  history: Partial<Record<DeliveryStage, string>>;
  confirmed: boolean;
}

/** The pickup point, drop-off, route and rider the demo uses for new orders. Real orders get their own. */
export const DEMO_LOGISTICS = { pickup: store, dropoff: hostel, route, rider };

const common = {
  pickup: store,
  dropoff: hostel,
  route,
  rider,
  address,
  payment,
};

export const DEMO_DELIVERIES: DemoDelivery[] = [
  {
    order: {
      ...common,
      id: "FG-1030",
      trackingId: "QK-7M4X9P2R",
      items: [
        {
          productId: "p01",
          variantId: "p01-navy",
          name: "Navy backpack",
          brand: "Roamer",
          quantity: 1,
          unitPrice: 18500,
        },
        {
          name: "Shockproof phone case",
          brand: "Shieldly",
          quantity: 2,
          unitPrice: 2500,
        },
      ],
      discount: 1500,
      discountLabel: "WELCOME10",
      shippingFee: 3500,
      shippingMethod: "Campus delivery (hostel gate)",
      freight: "air",
    },
    live: true,
    baseStage: "in_transit",
    history: {
      ordered: hoursAgo(30),
      packing: hoursAgo(28),
      shipped: hoursAgo(4),
    },
    confirmed: false,
  },
  {
    order: {
      ...common,
      id: "FG-1031",
      trackingId: "QK-2D8K5V1N",
      items: [
        {
          name: "Wireless earbuds",
          brand: "Sonique",
          quantity: 1,
          unitPrice: 12900,
        },
      ],
      discount: 0,
      shippingFee: 2500,
      shippingMethod: "Campus delivery (hostel gate)",
      freight: "air",
    },
    live: false,
    baseStage: "packing",
    history: { ordered: hoursAgo(0.6), packing: hoursAgo(0.2) },
    confirmed: false,
  },
  {
    order: {
      ...common,
      id: "FG-1032",
      trackingId: "QK-9T3H6C8W",
      items: [
        {
          name: "Desk lamp with USB port",
          brand: "Lumio",
          quantity: 1,
          unitPrice: 9800,
        },
      ],
      discount: 0,
      shippingFee: 2500,
      shippingMethod: "Campus delivery (hostel gate)",
      freight: "sea",
    },
    live: false,
    baseStage: "shipped",
    history: {
      ordered: hoursAgo(20),
      packing: hoursAgo(18),
      shipped: hoursAgo(10),
    },
    confirmed: false,
  },
  {
    order: {
      ...common,
      id: "FG-1025",
      trackingId: "QK-5J1B7Y4Q",
      items: [
        {
          name: "Running sneakers, size 42",
          brand: "Stridex",
          quantity: 1,
          unitPrice: 21000,
        },
      ],
      discount: 0,
      shippingFee: 2500,
      shippingMethod: "Campus delivery (hostel gate)",
      freight: "air",
    },
    live: false,
    baseStage: "delivered",
    history: {
      ordered: hoursAgo(80),
      packing: hoursAgo(78),
      shipped: hoursAgo(60),
      in_transit: hoursAgo(26.5),
      delivered: hoursAgo(26),
    },
    confirmed: true,
  },
];

// Demo only. In the real app the code lives on the server and is checked there, never in the browser.
export const DEMO_DELIVERY_CODES: Record<string, string> = {
  "FG-1030": "4821-KQ7M",
};
