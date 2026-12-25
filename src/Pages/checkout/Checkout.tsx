import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPinOff, ReceiptText } from "lucide-react";
import { useGoBack } from "../../hooks/useGoBack";
import { useCart } from "../../context/useCart";
import { useAuth } from "../../auth/authContext";
import { useAccount } from "../profile/AccountContext";
import EmptyState from "../../Components/Ui/EmptyState";
import { Button } from "../../Components/Ui/Button";
import SkeletonRegion from "../../Components/skeleton/SkeletonRegion";
import { Skeleton } from "../../Components/skeleton/Skeleton";
import InvoicePaper from "../../Components/checkout/InvoicePaper";
import PaymentSheet from "../../Components/checkout/PaymentSheet";
import TransferPanel from "../../Components/checkout/TransferPanel";
import UssdBankPick from "../../Components/checkout/UssdBankPick";
import UssdPanel from "../../Components/checkout/UssdPanel";
import StatusSheet from "../../Components/checkout/StatusSheet";
import DemoOutcomePicker from "../../Components/checkout/DemoOutcomePicker";
import {
  useCheckoutQuote,
  toQuoteLines,
} from "../../Components/checkout/useCheckoutQuote";
import { useCheckoutPayment } from "../../Components/checkout/useCheckoutPayment";
import {
  fixSelection,
  readLastMethod,
  type MethodSelection,
} from "../../Components/checkout/methodSelection";
import { checkCoupon, listSavedCards } from "../../services/paymentService";
import { cleanLabel } from "../../services/paymentValidation";
import { BRAND_NAME } from "../../data/brand";
import { LEGAL_BUSINESS_NAME } from "../../data/policyConfig";
import { readCheckoutPromo, saveCheckoutPromo } from "../cart/checkoutPromo";
import type { SavedCard } from "../../types/payment";
import "./checkout.css";

const AUTO_CONTINUE_MS = 2200; // how long the green tick stays before the order screen opens

/**
 * /checkout. The order as an invoice (top) and a draggable payment sheet (bottom).
 * The page only puts blocks together: prices come from the payment service, and the whole
 * payment flow lives in useCheckoutPayment.
 */
function Checkout() {
  const navigate = useNavigate();
  const goBack = useGoBack("/cart");
  const { user } = useAuth();
  const { profile, addresses } = useAccount();
  const { items, clearCart } = useCart();
  const userId = user?.id ?? "";

  const [promoCode, setPromoCodeState] = useState<string | null>(
    readCheckoutPromo,
  );
  const [notice, setNotice] = useState("");
  const [consent, setConsent] = useState(false);
  const [rawSelection, setRawSelection] =
    useState<MethodSelection>(readLastMethod);
  const [cards, setCards] = useState<SavedCard[] | null>(null);
  const [paidOrderId, setPaidOrderId] = useState<string | null>(null);
  const [addressChoice, setAddressChoice] = useState<string | null>(null);

  const setPromoCode = useCallback((code: string | null) => {
    setPromoCodeState(code);
    saveCheckoutPromo(code);
    setNotice("");
  }, []);

  useEffect(() => {
    const previous = document.title;
    document.title = `Checkout · ${BRAND_NAME}`;
    return () => {
      document.title = previous;
    };
  }, []);

  // Saved cards (type and last 4 digits only)
  useEffect(() => {
    let stale = false;
    listSavedCards()
      .then((list) => {
        if (!stale) setCards(list);
      })
      .catch(() => {
        if (!stale) setCards([]); // no cards is a safe fallback: the shopper can still use a new card
      });
    return () => {
      stale = true;
    };
  }, []);

  const selection =
    cards === null ? rawSelection : fixSelection(rawSelection, cards);

  // The delivery address: the shopper's choice, otherwise their default, otherwise the first one
  const addressId =
    addresses.find((a) => a.id === addressChoice)?.id ??
    addresses.find((a) => a.isDefault)?.id ??
    addresses[0]?.id ??
    null;

  const rejectPromo = useCallback(
    (message: string) => {
      setPromoCode(null);
      setNotice(message);
    },
    [setPromoCode],
  );

  // After payment the cart is empty on purpose, so the page stops asking for a price
  const { state: quoteState, reload } = useCheckoutQuote(
    items,
    promoCode,
    userId,
    paidOrderId === null,
    rejectPromo,
  );
  const quote = quoteState.status === "ready" ? quoteState.quote : null;
  const refreshing = quoteState.status === "ready" && quoteState.refreshing;

  const lines = useMemo(() => toQuoteLines(items), [items]);

  const flow = useCheckoutPayment({
    userId,
    lines,
    promoCode,
    addressId,
    total: quote && !refreshing ? quote.total : null,
    consent,
    selection,
    onPaid: (orderId) => {
      setPaidOrderId(orderId);
      saveCheckoutPromo(null);
      clearCart();
    },
    onPriceChanged: reload,
  });

  const orderId =
    flow.overlay?.kind === "success" ? flow.overlay.orderId : null;
  const viewOrder = useCallback(() => {
    if (orderId)
      navigate(`/order-status/${encodeURIComponent(orderId)}`, {
        replace: true,
      });
  }, [navigate, orderId]);

  useEffect(() => {
    if (!orderId) return;
    const timer = window.setTimeout(viewOrder, AUTO_CONTINUE_MS);
    return () => window.clearTimeout(timer);
  }, [orderId, viewOrder]);

  // Each step (invoice, transfer, USSD) opens at the top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [flow.phase.name]);

  const validatePromo = useCallback(
    async (code: string) => {
      const result = await checkCoupon(code, { userId });
      return result.ok ? null : result.message;
    },
    [userId],
  );

  // An empty cart has nothing to pay for (but not after a payment, when it is empty on purpose)
  if (items.length === 0 && paidOrderId === null)
    return <Navigate to="/cart" replace />;

  const blockedReason = !quote
    ? "Loading your invoice…"
    : refreshing
      ? "Updating your total…"
      : !addressId
        ? "Add a delivery address to continue."
        : null;

  const sellerName = cleanLabel(LEGAL_BUSINESS_NAME ?? BRAND_NAME, 80);
  const busyOverlay = flow.overlay !== null;

  return (
    <div className="checkout-page">
      <div className="checkout-page__content" inert={busyOverlay}>
        {flow.phase.name === "transfer" && (
          <TransferPanel
            details={flow.phase.details}
            onSent={flow.confirmSent}
            onExpire={flow.checkNow}
            onChangeMethod={flow.changeMethod}
          />
        )}
        {flow.phase.name === "ussd-bank" && (
          <UssdBankPick
            onChoose={flow.chooseBank}
            onChangeMethod={flow.changeMethod}
            working={flow.starting}
          />
        )}
        {flow.phase.name === "ussd" && (
          <UssdPanel
            details={flow.phase.details}
            onSent={flow.confirmSent}
            onExpire={flow.checkNow}
            onChangeMethod={flow.changeMethod}
          />
        )}

        {flow.phase.name === "invoice" && (
          <div className="checkout-page__invoice">
            <header className="checkout-page__header">
              <Link
                className="checkout-page__back"
                to="/cart"
                aria-label="Back to cart"
                onClick={goBack}
              >
                <ArrowLeft size={20} aria-hidden="true" />
              </Link>
              <h1 className="checkout-page__title">Invoice</h1>
              {quote && (
                <span className="checkout-page__chip">
                  {quote.invoiceNumber}
                </span>
              )}
            </header>

            {notice && (
              <p className="checkout-page__notice" role="status">
                {notice}
              </p>
            )}

            {quoteState.status === "loading" && (
              <SkeletonRegion
                label="your invoice"
                className="checkout-page__skeleton"
              >
                <Skeleton height={360} radius="md" />
              </SkeletonRegion>
            )}

            {quoteState.status === "error" && (
              <EmptyState
                icon={ReceiptText}
                title="We couldn’t prepare your invoice"
                actions={
                  <>
                    <Button onClick={reload}>Try again</Button>
                    <Link
                      className="checkout-page__link"
                      to="/cart"
                      onClick={goBack}
                    >
                      Back to cart
                    </Link>
                  </>
                }
              >
                {quoteState.message}
              </EmptyState>
            )}

            {quote && (
              <>
                <InvoicePaper
                  quote={quote}
                  customerName={cleanLabel(profile.fullName, 80)}
                  sellerName={sellerName}
                  refreshing={refreshing}
                />

                <section
                  className="checkout-page__address"
                  aria-label="Delivery address"
                >
                  {addresses.length === 0 ? (
                    <div className="checkout-page__no-address">
                      <MapPinOff size={20} aria-hidden="true" />
                      <p>You need a delivery address before you can pay.</p>
                      <Link
                        className="checkout-page__link"
                        to="/account/addresses"
                      >
                        Add an address
                      </Link>
                    </div>
                  ) : (
                    <>
                      <label
                        className="checkout-page__address-label"
                        htmlFor="checkout-address"
                      >
                        Deliver to
                      </label>
                      <select
                        id="checkout-address"
                        className="checkout-page__select"
                        value={addressId ?? ""}
                        onChange={(e) => setAddressChoice(e.target.value)}
                      >
                        {addresses.map((a) => (
                          <option key={a.id} value={a.id}>
                            {cleanLabel(
                              `${a.label} · ${a.street}, ${a.city}`,
                              100,
                            )}
                          </option>
                        ))}
                      </select>
                      <Link
                        className="checkout-page__link"
                        to="/account/addresses"
                      >
                        Add or edit addresses
                      </Link>
                    </>
                  )}
                </section>
              </>
            )}

            <DemoOutcomePicker />
          </div>
        )}

        {flow.phase.name !== "invoice" && (
          <div className="checkout-page__demo">
            <DemoOutcomePicker />
          </div>
        )}
      </div>

      {flow.phase.name === "invoice" && quote && (
        <PaymentSheet
          total={quote.total}
          selection={selection}
          onSelectionChange={setRawSelection}
          cards={cards}
          promoCode={promoCode}
          onApplyPromo={setPromoCode}
          onRemovePromo={() => setPromoCode(null)}
          validatePromo={validatePromo}
          consent={consent}
          onConsentChange={setConsent}
          onPay={flow.pay}
          paying={flow.starting}
          blockedReason={blockedReason}
        />
      )}

      {flow.overlay && (
        <StatusSheet
          overlay={flow.overlay}
          onClose={flow.dismiss}
          onTryAgain={flow.tryAgain}
          onViewOrder={viewOrder}
        />
      )}
    </div>
  );
}

export default Checkout;
