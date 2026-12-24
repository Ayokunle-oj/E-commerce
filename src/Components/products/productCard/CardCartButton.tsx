import { useNavigate } from "react-router-dom";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import type { Product } from "../../../types/product";
import { useCart } from "../../../context/useCart";
import { useAuth } from "../../../auth/authContext";
import "./CardCartButton.css";

function CardCartButton({ product }: { product: Product }) {
  const { items, addToCart, setQuantity, deleteItem } = useCart();
  const { requireAuth } = useAuth();
  const navigate = useNavigate();
  const { id, name, stock, hasVariants } = product;
  const quantity = items.find((i) => i.lineId === id)?.quantity ?? 0;

  if (stock <= 0) return null;

  function handleAdd() {
    // Products with options open their page so the buyer can choose first
    if (hasVariants) return navigate(`/product/${id}`);
    if (requireAuth("Sign in to add items to your cart.")) addToCart(product);
  }

  if (quantity === 0 || hasVariants) {
    return (
      <button type="button" className="card-cart card-cart--add" onClick={handleAdd} aria-label={hasVariants ? `Choose options for ${name}` : `Add ${name} to cart`}>
        <ShoppingBag size={16} aria-hidden="true" />
      </button>
    );
  }

  return (
    <div className="card-cart card-cart--stepper" role="group" aria-label={`Quantity of ${name} in your cart`}>
      <button type="button" aria-label="Decrease quantity" onClick={() => (quantity <= 1 ? deleteItem(id) : setQuantity(id, quantity - 1))}>
        <Minus size={14} aria-hidden="true" />
      </button>
      <span aria-live="polite">{quantity}</span>
      <button type="button" aria-label="Increase quantity" disabled={quantity >= stock} onClick={() => setQuantity(id, quantity + 1)}>
        <Plus size={14} aria-hidden="true" />
      </button>
    </div>
  );
}
export default CardCartButton;
