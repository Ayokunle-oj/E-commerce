import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, TriangleAlert } from "lucide-react";
import { Button } from "../../Components/Ui/Button";
import { BRAND_NAME } from "../../data/brand";
import {
  LEGAL_BUSINESS_NAME,
  NOT_RETURNABLE,
  POLICY_LAST_UPDATED,
  POLICY_REVIEWED,
  REFUND_PROCESSING_DAYS,
  RETURN_SHIPPING_PAID_BY,
  RETURN_WINDOW_DAYS,
  SUPPORT_EMAIL,
  SUPPORT_PHONE,
} from "../../data/policyConfig";
import "./refundPolicy.css";

/** Shows a value from policyConfig, or a visible "[to be confirmed]" if it has not been decided yet. */
function Value({ of }: { of: string | number | null }): ReactNode {
  return of === null ? <mark className="policy__todo">[to be confirmed]</mark> : of;
}

/** /refund-policy. Public: anyone can read it before they buy. */
function RefundPolicy() {
  const navigate = useNavigate();
  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate("/"));

  return (
    <div className="policy">
      <Button variant="ghost" size="sm" onClick={goBack} icon={<ArrowLeft size={16} aria-hidden="true" />}>
        Back
      </Button>
      <h1 className="policy__title">Return &amp; Refund Policy</h1>
      <p className="policy__updated">Last updated: {POLICY_LAST_UPDATED}</p>

      {!POLICY_REVIEWED && (
        <p className="policy__draft" role="note">
          <TriangleAlert size={18} aria-hidden="true" />
          <span>
            <strong>Draft.</strong> This policy has not been reviewed by a lawyer yet.
          </span>
        </p>
      )}

      <section>
        <h2>1. Who this applies to</h2>
        <p>
          This policy covers orders placed on {BRAND_NAME}, sold by <Value of={LEGAL_BUSINESS_NAME} />.
          It sits alongside, and does not replace, any rights you have under Nigerian consumer
          protection law.
        </p>
      </section>

      <section>
        <h2>2. Return window</h2>
        <p>
          You can ask to return an item within <strong>{RETURN_WINDOW_DAYS} days</strong> of it being
          delivered. The {RETURN_WINDOW_DAYS} days start on the day you confirm delivery with your
          delivery code, or the day the order shows as delivered, whichever is first.
        </p>
      </section>

      <section>
        <h2>3. What can be returned</h2>
        <p>
          Items should be in the condition you received them, with their original packaging and
          accessories. Keep your order ID, as we will ask for it.
        </p>
        <p>Items we cannot accept back:</p>
        <ul>
          {NOT_RETURNABLE.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2>4. Wrong, damaged or faulty items</h2>
        <p>
          If your item arrives damaged, faulty or is not what you ordered, tell us within the{" "}
          {RETURN_WINDOW_DAYS}-day window and include clear photos of the item and its packaging.
          We will offer a replacement or a refund once we have checked the problem.
        </p>
      </section>

      <section>
        <h2>5. How to start a return</h2>
        <ol>
          <li>Open the order in your account and note the order ID.</li>
          <li>
            Contact us at <Value of={SUPPORT_EMAIL} /> or <Value of={SUPPORT_PHONE} /> with the order
            ID and your reason. Add photos if the item is damaged or wrong.
          </li>
          <li>We will reply with the next steps. Please do not send the item before we do.</li>
        </ol>
        <p>
          Return shipping is paid by <Value of={RETURN_SHIPPING_PAID_BY} />.
        </p>
      </section>

      <section>
        <h2>6. Refunds</h2>
        <p>
          Approved refunds go back to the payment method you used, through our payment provider,
          Paystack. After we approve a refund it can take up to{" "}
          <Value of={REFUND_PROCESSING_DAYS === null ? null : `${REFUND_PROCESSING_DAYS} days`} /> to
          show in your account, depending on your bank.
        </p>
      </section>

      <section>
        <h2>7. Delivery code</h2>
        <p>
          When your package arrives we ask for a delivery code so we know it reached you. Only share
          it with the rider once you are holding your package. If something is wrong with your order,
          you can still report it within the return window after confirming.
        </p>
      </section>

      <section>
        <h2>8. Your payment information</h2>
        <p>
          We never see or store your full card number. Never share your card PIN or a bank OTP with
          anyone, including people who say they work for {BRAND_NAME}.
        </p>
      </section>

      <section>
        <h2>9. Contact</h2>
        <p>
          Email: <Value of={SUPPORT_EMAIL} />
          <br />
          Phone: <Value of={SUPPORT_PHONE} />
        </p>
      </section>
    </div>
  );
}

export default RefundPolicy;
