import { useEffect, useId, useRef } from "react";
import { Check, Send, TriangleAlert } from "lucide-react";
import { canRetry, type Overlay } from "./useCheckoutPayment";
import type { PaymentFailReason } from "../../types/payment";
import "./statusSheet.css";

interface Props {
  overlay: NonNullable<Overlay>;
  onClose: () => void;
  onTryAgain: () => void;
  onViewOrder: () => void;
}

const FAIL_TITLES: Record<PaymentFailReason, string> = {
  declined: "Payment didn’t go through",
  expired: "Time ran out",
  not_received: "We haven’t received your payment",
  price_changed: "The price changed",
  too_many_attempts: "Too many attempts",
  network: "Connection lost",
  invalid: "There is a problem",
};

/**
 * The bottom sheet that covers the checkout while a payment is being checked, after it worked,
 * and after it failed: the paper plane, the green tick and the warning triangle.
 * It cannot be dismissed while processing.
 */
function StatusSheet({ overlay, onClose, onTryAgain, onViewOrder }: Props) {
  const titleId = useId();
  const textId = useId();
  const ref = useRef<HTMLDivElement>(null);

  // Move focus into the sheet when it appears, and again when it changes (processing -> result)
  useEffect(() => {
    ref.current?.focus();
  }, [overlay.kind]);

  const failed = overlay.kind === "failed" ? overlay : null;

  return (
    <div className="status-sheet__backdrop">
      <div
        ref={ref}
        className="status-sheet"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={textId}
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key === "Escape" && failed) onClose();
        }}
      >
        <span className="status-sheet__grip" aria-hidden="true" />

        {overlay.kind === "processing" && (
          <>
            <div className="status-sheet__art status-sheet__art--plane" aria-hidden="true">
              <span className="status-sheet__trail" />
              <span className="status-sheet__trail status-sheet__trail--short" />
              <Send size={44} className="status-sheet__plane" />
            </div>
            <h2 id={titleId} className="status-sheet__title">Confirming your payment</h2>
            <p id={textId} className="status-sheet__text" role="status">
              Please keep this screen open. This usually takes a few seconds.
            </p>
            <div className="status-sheet__buttons">
              <button type="button" className="status-sheet__btn status-sheet__btn--primary" disabled aria-busy="true">
                Processing
                <span className="status-sheet__spinner" aria-hidden="true" />
              </button>
            </div>
          </>
        )}

        {overlay.kind === "success" && (
          <>
            <div className="status-sheet__art status-sheet__art--success" aria-hidden="true">
              <Check size={40} strokeWidth={3} />
            </div>
            <h2 id={titleId} className="status-sheet__title">Payment received</h2>
            <p id={textId} className="status-sheet__text" role="status">
              Thank you. Your order is confirmed. Taking you to your order now.
            </p>
            <div className="status-sheet__buttons">
              <button type="button" className="status-sheet__btn status-sheet__btn--primary" onClick={onViewOrder}>
                View order
              </button>
            </div>
          </>
        )}

        {failed && (
          <>
            <div className="status-sheet__art status-sheet__art--failed" aria-hidden="true">
              <TriangleAlert size={44} />
            </div>
            <h2 id={titleId} className="status-sheet__title">{FAIL_TITLES[failed.reason]}</h2>
            <p id={textId} className="status-sheet__text" role="alert">{failed.message}</p>
            <div className="status-sheet__buttons">
              {failed.reason === "price_changed" ? (
                <button type="button" className="status-sheet__btn status-sheet__btn--primary" onClick={onClose}>
                  Review new price
                </button>
              ) : (
                <>
                  <button type="button" className="status-sheet__btn status-sheet__btn--secondary" onClick={onClose}>
                    Close
                  </button>
                  {canRetry(failed.reason) && (
                    <button type="button" className="status-sheet__btn status-sheet__btn--primary" onClick={onTryAgain}>
                      {failed.reason === "network" ? "Check again" : "Try again"}
                    </button>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default StatusSheet;
