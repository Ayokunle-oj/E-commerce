import { useId } from "react";
import { Link } from "react-router-dom";
import { PRIVACY_PATH, REFUND_POLICY_PATH, TERMS_PATH } from "../../data/checkoutLegal";
import "./consentCheck.css";

interface Props {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Shown in red when the shopper tried to pay without agreeing. */
  showError: boolean;
}

function PolicyLink({ to, children }: { to: string; children: string }) {
  // A new tab, so reading a policy never loses the checkout
  return (
    <Link to={to} target="_blank" rel="noopener noreferrer">
      {children}
    </Link>
  );
}

/**
 * The agreement box. It starts unticked (a pre-ticked box is not consent) and Pay stays blocked
 * until it is ticked. Only policies that exist are linked: set TERMS_PATH and PRIVACY_PATH in
 * data/checkoutLegal.ts when those pages are written.
 */
function ConsentCheck({ checked, onChange, showError }: Props) {
  const id = useId();
  return (
    <div className="consent-check">
      <div className="consent-check__row">
        <input
          id={id}
          className="consent-check__box"
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={showError && !checked ? true : undefined}
          aria-describedby={showError && !checked ? `${id}-error` : undefined}
        />
        <label className="consent-check__label" htmlFor={id}>
          I have read and agree to the <PolicyLink to={REFUND_POLICY_PATH}>Return &amp; Refund Policy</PolicyLink>
          {TERMS_PATH && (
            <>
              , the <PolicyLink to={TERMS_PATH}>Terms of Service</PolicyLink>
            </>
          )}
          {PRIVACY_PATH && (
            <>
              {" "}and the <PolicyLink to={PRIVACY_PATH}>Privacy Policy</PolicyLink>
            </>
          )}
          , and I confirm the items, total and delivery address above are correct.
        </label>
      </div>
      {showError && !checked && (
        <p id={`${id}-error`} className="consent-check__error" role="alert">
          Tick the box to continue.
        </p>
      )}
    </div>
  );
}

export default ConsentCheck;
