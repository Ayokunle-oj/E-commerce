import { useRef, useState, type FormEvent } from "react";
import { findPromo } from "../../Pages/cart/cartUtils";
import { LIMITS, toPromoCode } from "../../data/inputRules";
import { Check } from "lucide-react";
import "./promoCode.css";

interface Props {
  appliedCode: string | null;
  onApply: (code: string) => void;
  onRemove: () => void;
  /**
   * Checks a cleaned code somewhere else (the checkout asks the payment service). Returns an
   * error message, or null when the code is good. Without it the code is checked here, in the cart.
   */
  validate?: (code: string) => Promise<string | null>;
}

export default function PromoCode({ appliedCode, onApply, onRemove, validate }: Props) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const busy = useRef(false); // set at once, so a double tap cannot send the code twice

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy.current) return;
    // Clean first: capital letters, digits, dash and underscore only, at most 20 characters
    const code = toPromoCode(value);
    if (!code) {
      setError("Enter a coupon code");
      return;
    }
    busy.current = true;
    setChecking(true);
    let problem: string | null;
    try {
      problem = validate
        ? await validate(code)
        : findPromo(code)
          ? null
          : "This code isn’t valid";
    } catch {
      problem = "We couldn’t check this code. Try again.";
    }
    busy.current = false;
    setChecking(false);
    if (problem) {
      setError(problem);
      return;
    }
    onApply(code);
    setValue("");
    setError("");
  }

  if (appliedCode) {
    return (
      <div className="promo-code promo-code--applied">
        <span className="promo-code__code">{appliedCode}</span>
        <span className="promo-code__status">
          <Check size={16} aria-hidden="true" />
          Coupon applied
        </span>
        <button type="button" className="promo-code__remove" onClick={onRemove}>
          Remove
        </button>
      </div>
    );
  }

  return (
    <form className="promo-code" onSubmit={handleSubmit} noValidate>
      <label className="promo-code__label" htmlFor="promo-code-input">
        Coupon code
      </label>
      <div className="promo-code__row">
        <input
          id="promo-code-input"
          className="promo-code__input"
          type="text"
          value={value}
          placeholder="Coupon code"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={LIMITS.promo * 2}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "promo-code-error" : undefined}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError("");
          }}
        />
        <button type="submit" className="promo-code__apply" disabled={checking}>
          {checking ? "Checking…" : "Apply"}
        </button>
      </div>
      {error && (
        <p id="promo-code-error" className="promo-code__error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
