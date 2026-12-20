// The facts the Return & Refund Policy page is built from. Change them here, the page follows.
// A value of null means "you still have to decide this": the page shows "[to be confirmed]".
// Do not set POLICY_REVIEWED to true until a Nigerian lawyer has read the page.

export const POLICY_REVIEWED = false;
export const POLICY_LAST_UPDATED = "20 December 2026";

export const RETURN_WINDOW_DAYS = 7; // decided: 7 days after delivery

export const LEGAL_BUSINESS_NAME: string | null = null;
export const SUPPORT_EMAIL: string | null = null;
export const SUPPORT_PHONE: string | null = null;
export const REFUND_PROCESSING_DAYS: number | null = null;
export const RETURN_SHIPPING_PAID_BY: string | null = null; // e.g. "the customer" or "Fimba Go"

export const NOT_RETURNABLE: readonly string[] = [
  "Items that have been used, washed or damaged by the customer",
  "Items missing their original packaging, tags or accessories",
];
