import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Heart, ShoppingBag } from "lucide-react";
import { useCart } from "../../context/useCart";
import CartItem from "../../Components/cartItem/CartItem";
import CartSummary from "../../Components/cartItem/CartSummary";
import UndoToast from "../../Components/cartItem/UndoToast";
import {
  calcTotals,
  formatNaira,
  markHintDone,
  shouldPlayHint,
} from "./cartUtils";
import { CHECKOUT_READY } from "./checkoutStatus";
import { readCheckoutPromo, saveCheckoutPromo } from "./checkoutPromo";
import "./cart.css";

function Cart() {
  const navigate = useNavigate();
  const location = useLocation();
  const { items, wishlist, setQuantity, removeItem, moveToWishlist } =
    useCart();

  // The coupon is kept for this tab, so it is still there when the shopper comes back from checkout
  const [promoCode, setPromoCodeState] = useState<string | null>(readCheckoutPromo);
  const setPromoCode = useCallback((code: string | null) => {
    setPromoCodeState(code);
    saveCheckoutPromo(code);
  }, []);
  const [hintPending, setHintPending] = useState(shouldPlayHint);

  const totals = useMemo(
    () => calcTotals(items, promoCode),
    [items, promoCode],
  );
  const isEmpty = items.length === 0;

  // Phones: the checkout bar is fixed to the screen, so leave room under the footer for it.
  // From 768px up the bar is hidden, its height is 0 and the usual spacing stays.
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const makeRoom = () => {
      document.body.style.paddingBottom = bar.offsetHeight
        ? `calc(${bar.offsetHeight}px + var(--bottom-nav-height) + env(safe-area-inset-bottom, 0px))`
        : "";
    };
    makeRoom();
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(makeRoom);
    observer?.observe(bar);
    return () => {
      observer?.disconnect();
      document.body.style.paddingBottom = "";
    };
  }, [isEmpty]);

  const finishHint = useCallback(() => {
    markHintDone();
    setHintPending(false);
  }, []);

  const goBack = () => {
    if (location.key === "default") navigate("/");
    else navigate(-1);
  };
  const goToCheckout = () => {
    if (!CHECKOUT_READY) return; // checkout page comes later
    navigate("/checkout");
  };

  return (
    <div className="cart-page">
      <header className="cart-page__header">
        <button
          type="button"
          className="cart-page__back"
          aria-label="Go back"
          onClick={goBack}
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </button>

        <div className="cart-page__heading">
          <h1 className="cart-page__title">My cart</h1>
          {!isEmpty && (
            <p className="cart-page__count">
              {totals.itemCount} {totals.itemCount === 1 ? "item" : "items"}
            </p>
          )}
        </div>

        <Link
          className="cart-page__wishlist"
          to="/wishlist"
          aria-label={
            wishlist.length > 0
              ? `Wishlist, ${wishlist.length} items`
              : "Wishlist"
          }
        >
          <Heart size={20} aria-hidden="true" />
          {wishlist.length > 0 && (
            <span className="cart-page__wishlist-count" aria-hidden="true">
              {wishlist.length}
            </span>
          )}
        </Link>
      </header>

      {isEmpty ? (
        <div className="cart-page__empty">
          <span className="cart-page__empty-icon">
            <ShoppingBag size={28} aria-hidden="true" />
          </span>
          <h2 className="cart-page__empty-title">Your cart is empty</h2>
          <p className="cart-page__empty-text">
            Items you add will show up here.
          </p>
          <Link className="cart-page__shop" to="/">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="cart-page__layout">
          <ul className="cart-page__list">
            {items.map((item, index) => (
              <CartItem
                key={item.lineId}
                item={item}
                playHint={hintPending && index === 0}
                onHintDone={finishHint}
                onQuantityChange={setQuantity}
                onRemove={removeItem}
                onWishlist={moveToWishlist}
              />
            ))}
          </ul>

          <aside className="cart-page__aside">
            <CartSummary
              totals={totals}
              promoCode={promoCode}
              onApplyPromo={setPromoCode}
              onRemovePromo={() => setPromoCode(null)}
              onCheckout={goToCheckout}
              checkoutReady={CHECKOUT_READY}
            />
          </aside>
        </div>
      )}

      {!isEmpty && (
        <div className="cart-page__bar" ref={barRef}>
          <button
            type="button"
            className="cart-page__checkout"
            onClick={goToCheckout}
            disabled={!CHECKOUT_READY}
          >
            {CHECKOUT_READY
              ? `Checkout for ${formatNaira(totals.total)}`
              : "Checkout coming soon"}
          </button>
        </div>
      )}

      <UndoToast />
    </div>
  );
}

export default Cart;
