import { Minus, Plus, Trash2 } from "lucide-react";
import "./inCartControl.css";

interface InCartControlProps {
  quantity: number; // how many of this exact variant are in the cart
  max: number; // the most that can be in the cart (the variant's stock)
  name: string;
  onChange: (next: number) => void;
  onRemove: () => void;
}

// The quantity stepper for something that is already in the cart.
// Minus at 1 turns into a bin and takes it out of the cart.
function InCartControl({ quantity, max, name, onChange, onRemove }: InCartControlProps) {
  return (
    <div
      className="in-cart-control"
      role="group"
      aria-label={`Quantity of ${name} in your cart`}
    >
      <button
        type="button"
        className="in-cart-control__step"
        aria-label={quantity <= 1 ? `Remove ${name} from cart` : "Decrease quantity"}
        onClick={() => (quantity <= 1 ? onRemove() : onChange(quantity - 1))}
      >
        {quantity <= 1 ? (
          <Trash2 size={18} aria-hidden="true" />
        ) : (
          <Minus size={18} aria-hidden="true" />
        )}
      </button>
      <span className="in-cart-control__qty" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        className="in-cart-control__step"
        aria-label="Increase quantity"
        title={quantity >= max ? `Only ${max} available` : undefined}
        disabled={quantity >= max}
        onClick={() => onChange(quantity + 1)}
      >
        <Plus size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

export default InCartControl;
