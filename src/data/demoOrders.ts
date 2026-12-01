export const DEMO_USER_ID = "demo-user";

export type DemoOrderStatus = "processing" | "shipped" | "delivered";

export interface DemoOrderPurchase {
  productId: string;
  userId: string;
  purchaseId: string;
  orderId: string;
  status: DemoOrderStatus;
  variantLabel?: string;
}

// Keep this empty until there are real demo orders; review eligibility must not be fabricated.
export const demoOrders: DemoOrderPurchase[] = [];
