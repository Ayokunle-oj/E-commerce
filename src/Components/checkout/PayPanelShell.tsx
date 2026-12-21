import type { ReactNode } from "react";
import { ArrowLeft, Clock, TriangleAlert } from "lucide-react";
import { formatNaira } from "../../Pages/cart/cartUtils";
import { TRANSFER_WINDOW_MINUTES } from "../../data/checkoutLegal";
import { useExpiry } from "./useExpiry";
import ProtectionNote from "./ProtectionNote";
import "./payPanelShell.css";

interface Props {
  title: string;
  amount: number;
  expiresAt: string;
  /** Runs once when the timer reaches zero. */
  onExpire: () => void;
  /** "Change payment method" and the back arrow. */
  onChangeMethod: () => void;
  /** The main button: "I've sent the money" / "I've dialled the code". */
  sentLabel: string;
  onSent: () => void;
  /** True when this is demo data: a warning banner is shown so nobody sends real money. */
  isDemo: boolean;
  children: ReactNode;
}

const WINDOW_SECONDS = TRANSFER_WINDOW_MINUTES * 60;

/** The frame both the transfer screen and the USSD screen sit in: amount, timer, buttons, protection note. */
function PayPanelShell({
  title,
  amount,
  expiresAt,
  onExpire,
  onChangeMethod,
  sentLabel,
  onSent,
  isDemo,
  children,
}: Props) {
  const { secondsLeft, label } = useExpiry(expiresAt, onExpire);
  const closed = secondsLeft === 0;
  const tone = secondsLeft <= 60 ? "urgent" : secondsLeft <= 300 ? "soon" : "calm";
  const percent = Math.min(100, Math.round((secondsLeft / WINDOW_SECONDS) * 100));

  return (
    <div className="pay-panel">
      <header className="pay-panel__header">
        <button type="button" className="pay-panel__back" onClick={onChangeMethod} aria-label="Back to choose a payment method">
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <h1 className="pay-panel__title">{title}</h1>
      </header>

      {isDemo && (
        <p className="pay-panel__demo" role="note">
          <TriangleAlert size={16} aria-hidden="true" />
          Demo only. These details are fake: do not send real money.
        </p>
      )}

      <section className="pay-panel__hero" aria-label="Amount to pay">
        <p className="pay-panel__hero-label">Send exactly</p>
        <p className="pay-panel__amount">{formatNaira(amount)}</p>
        <div className={`pay-panel__timer pay-panel__timer--${tone}`} role="timer" aria-live="off">
          <Clock size={16} aria-hidden="true" />
          {closed ? "Time is up" : `Pay within ${label}`}
        </div>
        <div className="pay-panel__bar" aria-hidden="true">
          <span className={`pay-panel__bar-fill pay-panel__bar-fill--${tone}`} style={{ width: `${percent}%` }} />
        </div>
      </section>

      <section className="pay-panel__details">{children}</section>

      <div className="pay-panel__actions">
        <button type="button" className="pay-panel__sent" onClick={onSent} disabled={closed}>
          {sentLabel}
        </button>
        <button type="button" className="pay-panel__change" onClick={onChangeMethod}>
          Change payment method
        </button>
      </div>

      <ProtectionNote />
    </div>
  );
}

export default PayPanelShell;
