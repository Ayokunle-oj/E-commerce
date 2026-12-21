import { useId, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Check, ChevronUp } from "lucide-react";
import { formatNaira } from "../../Pages/cart/cartUtils";
import PromoCode from "../cartItem/PromoCode";
import MethodList from "./MethodList";
import ConsentCheck from "./ConsentCheck";
import { describeSelection, type MethodSelection } from "./methodSelection";
import type { SavedCard } from "../../types/payment";
import "./paymentSheet.css";

interface Props {
  total: number;
  selection: MethodSelection;
  onSelectionChange: (next: MethodSelection) => void;
  cards: SavedCard[] | null;
  promoCode: string | null;
  onApplyPromo: (code: string) => void;
  onRemovePromo: () => void;
  validatePromo: (code: string) => Promise<string | null>;
  consent: boolean;
  onConsentChange: (checked: boolean) => void;
  onPay: () => void;
  /** True while the first step of a payment is starting. The button shows a spinner. */
  paying: boolean;
  /** Why Pay cannot be pressed yet (no address, price loading...). Shown under the button. */
  blockedReason: string | null;
}

const DRAG_START_PX = 6; // less than this is a tap, not a drag

/**
 * The bottom sheet. Collapsed it shows the payment method that will be used (the last one used,
 * or the default) and the Pay button. Drag the handle up, or tap it, to choose another method
 * or add a coupon. Drag down to close it again.
 */
function PaymentSheet({
  total,
  selection,
  onSelectionChange,
  cards,
  promoCode,
  onApplyPromo,
  onRemovePromo,
  validatePromo,
  consent,
  onConsentChange,
  onPay,
  paying,
  blockedReason,
}: Props) {
  const regionId = useId();
  const [open, setOpen] = useState(false);
  const [dragHeight, setDragHeight] = useState<number | null>(null);
  const [triedWithoutConsent, setTriedWithoutConsent] = useState(false);
  const regionRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startY: number; startHeight: number; full: number; moved: boolean } | null>(null);

  const method = describeSelection(selection, cards ?? []);

  function onPointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    const region = regionRef.current;
    if (!region) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    // The most the region can open to is its content height, capped like the CSS cap
    const full = Math.min(region.scrollHeight, window.innerHeight * 0.55);
    drag.current = { startY: event.clientY, startHeight: open ? full : 0, full, moved: false };
  }

  function onPointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d) return;
    const delta = event.clientY - d.startY;
    if (!d.moved && Math.abs(delta) < DRAG_START_PX) return;
    d.moved = true;
    // Dragging up (negative delta) makes the sheet taller
    setDragHeight(Math.min(d.full, Math.max(0, d.startHeight - delta)));
  }

  function endDrag(event: ReactPointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    if (!d.moved) {
      setOpen((v) => !v); // a tap on the handle
    } else {
      const height = Math.min(d.full, Math.max(0, d.startHeight - (event.clientY - d.startY)));
      setOpen(height > d.full / 2);
    }
    setDragHeight(null);
  }

  function pay() {
    if (!consent) {
      setTriedWithoutConsent(true);
      return;
    }
    onPay();
  }

  const regionStyle = dragHeight === null ? undefined : { maxHeight: `${dragHeight}px`, transition: "none" };
  const expanded = dragHeight === null ? open : dragHeight > 0;

  return (
    <section className="payment-sheet" aria-label="Payment">
      <button
        type="button"
        className="payment-sheet__handle"
        aria-expanded={expanded}
        aria-controls={regionId}
        aria-label={expanded ? "Hide payment options" : "Show payment options"}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
      >
        <span className="payment-sheet__grip" aria-hidden="true" />
      </button>

      <div className="payment-sheet__summary">
        <div className="payment-sheet__method">
          <span className="payment-sheet__method-title">{method.title}</span>
          <span className="payment-sheet__method-detail">{method.detail}</span>
        </div>
        <button type="button" className="payment-sheet__change" onClick={() => setOpen((v) => !v)}>
          <ChevronUp
            size={16}
            aria-hidden="true"
            className={`payment-sheet__chevron${expanded ? " payment-sheet__chevron--down" : ""}`}
          />
          {expanded ? "Done" : "Change"}
        </button>
      </div>

      <div
        id={regionId}
        ref={regionRef}
        className={`payment-sheet__region${open ? " payment-sheet__region--open" : ""}`}
        style={regionStyle}
        inert={!expanded}
      >
        <div className="payment-sheet__region-inner">
          <MethodList selection={selection} onChange={onSelectionChange} cards={cards} />
          <div className="payment-sheet__coupon">
            <h3 className="payment-sheet__coupon-title">Coupon</h3>
            <PromoCode
              appliedCode={promoCode}
              onApply={onApplyPromo}
              onRemove={onRemovePromo}
              validate={validatePromo}
            />
          </div>
        </div>
      </div>

      <div className="payment-sheet__footer">
        <ConsentCheck checked={consent} onChange={onConsentChange} showError={triedWithoutConsent} />
        <button
          type="button"
          className="payment-sheet__pay"
          onClick={pay}
          aria-busy={paying || undefined}
          aria-disabled={paying || blockedReason !== null || undefined}
          disabled={paying || blockedReason !== null}
        >
          {paying ? (
            <span className="payment-sheet__spinner" aria-hidden="true" />
          ) : (
            <Check size={18} aria-hidden="true" />
          )}
          {paying ? "One moment…" : `Approve & pay ${formatNaira(total)}`}
        </button>
        {blockedReason && <p className="payment-sheet__blocked">{blockedReason}</p>}
      </div>
    </section>
  );
}

export default PaymentSheet;
