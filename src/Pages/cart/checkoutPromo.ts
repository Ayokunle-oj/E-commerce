// Carries the coupon from the cart to the checkout (and back) for this browser tab only.
// It only holds a code. The price is always worked out again by the payment service.
import { toPromoCode } from "../../data/inputRules";
import { findPromo } from "./cartUtils";

const KEY = "fimba-checkout-promo";

/** The saved coupon, cleaned, or null when there is none or it is not a known code. */
export function readCheckoutPromo(): string | null {
  try {
    const code = toPromoCode(window.sessionStorage.getItem(KEY) ?? "");
    return code !== "" && findPromo(code) ? code : null;
  } catch {
    return null;
  }
}

export function saveCheckoutPromo(code: string | null): void {
  try {
    if (code) window.sessionStorage.setItem(KEY, toPromoCode(code));
    else window.sessionStorage.removeItem(KEY);
  } catch {
    /* storage can be unavailable; the coupon is then only kept on this screen */
  }
}
