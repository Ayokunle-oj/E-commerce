// SAMPLE purchase history of the demo customer. Only this decides who may leave a verified review.
// Replace with the customer's real orders from the backend. Nothing here is a real order.

export const DEMO_USER_ID = "user_demo";

export type PurchaseStatus = "processing" | "shipped" | "delivered";

export interface Purchase {
  id: string; // one id per ordered item (an order line), the review is tied to it
  orderId: string;
  userId: string;
  productId: string;
  variantId?: string;
  status: PurchaseStatus;
  deliveredOn?: string; // "YYYY-MM-DD"
}

export const DEMO_PURCHASES: Purchase[] = [
  // Backpack: delivered, one review allowed
  {
    id: "ol_1001_1",
    orderId: "FG-1001",
    userId: DEMO_USER_ID,
    productId: "p01",
    variantId: "p01-navy",
    status: "delivered",
    deliveredOn: "2026-10-20",
  },
  // Sneakers: bought twice, so two reviews are allowed (one for each purchase), never a third
  {
    id: "ol_1002_1",
    orderId: "FG-1002",
    userId: DEMO_USER_ID,
    productId: "p04",
    variantId: "p04-42-black",
    status: "delivered",
    deliveredOn: "2026-10-25",
  },
  {
    id: "ol_1010_1",
    orderId: "FG-1010",
    userId: DEMO_USER_ID,
    productId: "p04",
    variantId: "p04-41-white",
    status: "delivered",
    deliveredOn: "2026-11-10",
  },
  // Earbuds: delivered, a product without options
  {
    id: "ol_1003_1",
    orderId: "FG-1003",
    userId: DEMO_USER_ID,
    productId: "p06",
    status: "delivered",
    deliveredOn: "2026-11-02",
  },
  // Headphones: ordered but not here yet, so no review yet
  {
    id: "ol_1020_1",
    orderId: "FG-1020",
    userId: DEMO_USER_ID,
    productId: "p07",
    status: "shipped",
  },
  // T-shirt: delivered
  {
    id: "ol_1004_1",
    orderId: "FG-1004",
    userId: DEMO_USER_ID,
    productId: "p09",
    variantId: "p09-m-black",
    status: "delivered",
    deliveredOn: "2026-11-05",
  },
];
