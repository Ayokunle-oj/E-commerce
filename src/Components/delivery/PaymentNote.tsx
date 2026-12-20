import { ShieldCheck } from "lucide-react";
import { BRAND_NAME } from "../../data/brand";
import "./paymentNote.css";

/** Plain statements about payment safety. Only say here what is true of the real checkout. */
function PaymentNote() {
  return (
    <section className="payment-note" aria-labelledby="payment-note-title">
      <h2 id="payment-note-title" className="payment-note__title">
        <ShieldCheck size={18} aria-hidden="true" />
        {BRAND_NAME} protects your payment information
      </h2>
      <ul className="payment-note__list">
        <li>Card payments are processed by Paystack, a payment provider.</li>
        <li>
          {BRAND_NAME} never sees or stores your full card number. Only the card type and last 4
          digits are kept, so they can appear on this receipt.
        </li>
        <li>
          Never share your card PIN, a bank OTP or your delivery code with anyone, including
          someone who says they work for {BRAND_NAME}.
        </li>
        <li>If a charge looks wrong, contact us with your order ID.</li>
      </ul>
    </section>
  );
}

export default PaymentNote;
