// The legal facts the checkout shows. Change them here, the checkout follows.
// A value of null means "not decided yet": the checkout then leaves that link out
// instead of linking to a page that does not exist.
//
// Before real customers pay, a Nigerian lawyer should read: the Terms of Service, the Privacy
// Policy (NDPA 2023), the Return & Refund Policy and the wording of the payment note.
// Keep CHECKOUT_LEGAL_REVIEWED false until that has happened.

export const CHECKOUT_LEGAL_REVIEWED = false;

export const REFUND_POLICY_PATH = "/refund-policy";
export const TERMS_PATH: string | null = null; // e.g. "/terms" once the page exists
export const PRIVACY_PATH: string | null = null; // e.g. "/privacy" once the page exists

/** How long a transfer or USSD payment stays open. It is the real life of the pay account. */
export const TRANSFER_WINDOW_MINUTES = 30;
