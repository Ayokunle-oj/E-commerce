import { ShieldCheck } from "lucide-react";
import { BRAND_NAME } from "../../data/brand";
import "./protectionNote.css";

/**
 * Plain statements about payment safety. Only say here what is true of the real checkout:
 * if the real flow changes, change this text too. It makes no promise about refunds, because
 * the refund rules are decided on the Return & Refund Policy page.
 */
function ProtectionNote() {
  return (
    <section className="protection-note" aria-labelledby="protection-note-title">
      <h2 id="protection-note-title" className="protection-note__title">
        <ShieldCheck size={18} aria-hidden="true" />
        Payment protection
      </h2>
      <ul className="protection-note__list">
        <li>Pay only into the details shown on this screen. They were made for this order and stop working when the timer ends.</li>
        <li>Send the exact amount shown. Your payment is confirmed automatically once the bank tells us.</li>
        <li>Card payments are handled by Paystack. {BRAND_NAME} never sees or stores your full card number.</li>
        <li>Never share your card PIN, a bank OTP or your delivery code with anyone, even someone who says they work for {BRAND_NAME}.</li>
        <li>If something looks wrong, contact us with your invoice number before you pay again.</li>
      </ul>
    </section>
  );
}

export default ProtectionNote;
