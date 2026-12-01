import { Minus, Plus } from "lucide-react";
import "./quantityStepper.css";

interface QuantityStepperProps {
  value: number;
  max: number;
  disabled?: boolean;
  onChange: (next: number) => void;
}

function QuantityStepper({ value, max, disabled = false, onChange }: QuantityStepperProps) {
  return (
    <div className="quantity-stepper" role="group" aria-label="Quantity">
      <button
        type="button"
        className="quantity-stepper__step"
        aria-label="Decrease quantity"
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={18} aria-hidden="true" />
      </button>
      <span className="quantity-stepper__value" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="quantity-stepper__step"
        aria-label="Increase quantity"
        title={value >= max ? `Only ${max} available` : undefined}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

export default QuantityStepper;
