import { useCallback, useEffect, useRef, useState } from "react";
import {
  cancelPayment,
  notifyPaid,
  startCard,
  startTransfer,
  startUssd,
  verifyPayment,
} from "../../services/paymentService";
import { saveLastMethod, type MethodSelection } from "./methodSelection";
import type {
  PayRequest,
  PaymentFailReason,
  PaymentStatus,
  QuoteLineInput,
  TransferDetails,
  UssdDetails,
} from "../../types/payment";

export type Phase =
  | { name: "invoice" }
  | { name: "transfer"; details: TransferDetails }
  | { name: "ussd-bank" }
  | { name: "ussd"; details: UssdDetails };

export type Overlay =
  | null
  | { kind: "processing" }
  | { kind: "success"; orderId: string }
  | {
      kind: "failed";
      reason: PaymentFailReason;
      message: string;
      /** The payment that failed. Null when nothing was created (a refused start). */
      paymentId: string | null;
    };

interface Inputs {
  userId: string;
  lines: QuoteLineInput[];
  promoCode: string | null;
  addressId: string | null;
  total: number | null;
  consent: boolean;
  selection: MethodSelection;
  /** Runs once when the payment is confirmed: the page empties the cart here. */
  onPaid: (orderId: string) => void;
  /** Runs when the server says the price changed: the page asks for the new price. */
  onPriceChanged: () => void;
}

const SLOW_POLL_MS = 4000; // waiting for a transfer the shopper has not confirmed yet
const FAST_POLL_MS = 1500; // after "I've sent it", and for a card
const MAX_POLL_ERRORS = 5;

const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** A new random key for one payment attempt. Works on plain http too (crypto.randomUUID does not). */
function newKey(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** The whole payment flow as one small state machine. The page only reads it and calls its actions. */
export function useCheckoutPayment(inputs: Inputs) {
  const [phase, setPhase] = useState<Phase>({ name: "invoice" });
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [starting, setStarting] = useState(false);

  const latest = useRef(inputs);
  useEffect(() => {
    latest.current = inputs;
  });
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  });

  const busy = useRef(false); // set at once, so a double tap can never start two payments
  const watching = useRef(0); // a new number stops any older watching loop
  const fast = useRef(false);
  const key = useRef(newKey());

  // A different price, address or method is a different payment, so it gets a new key
  const { total, addressId, promoCode, selection } = inputs;
  useEffect(() => {
    key.current = newKey();
  }, [total, addressId, promoCode, selection.kind, selection.cardId]);

  useEffect(
    () => () => {
      watching.current += 1; // leaving the page stops the loop
    },
    [],
  );

  // Closing the tab in the middle of a payment is almost always a mistake
  const midPayment =
    phase.name === "transfer" || phase.name === "ussd" || overlay?.kind === "processing";
  useEffect(() => {
    if (!midPayment) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [midPayment]);

  /** Acts on an answer. True when the payment is over (paid or failed). */
  const apply = useCallback((status: PaymentStatus, paymentId: string): boolean => {
    if (status.status === "pending") return false;
    watching.current += 1;
    fast.current = false;
    busy.current = false;
    if (status.status === "success") {
      saveLastMethod(latest.current.selection);
      latest.current.onPaid(status.orderId);
      setOverlay({ kind: "success", orderId: status.orderId });
    } else {
      setOverlay({ kind: "failed", reason: status.reason, message: status.message, paymentId });
    }
    return true;
  }, []);

  const failNetwork = useCallback((paymentId: string) => {
    watching.current += 1;
    busy.current = false;
    setOverlay({
      kind: "failed",
      reason: "network",
      paymentId,
      message:
        "We lost the connection while checking your payment. Don’t pay again. Check again in a moment, or look in your orders to see if it went through.",
    });
  }, []);

  /** Checks the payment until it is paid or failed. Slow while waiting for a transfer, fast after "I've sent it". */
  const watch = useCallback(
    (paymentId: string) => {
      const id = ++watching.current;
      void (async () => {
        let errors = 0;
        while (id === watching.current) {
          try {
            const status = await verifyPayment(paymentId, { userId: latest.current.userId });
            if (id !== watching.current) return;
            errors = 0;
            if (apply(status, paymentId)) return;
          } catch {
            errors += 1;
            if (errors >= MAX_POLL_ERRORS) {
              if (id === watching.current) failNetwork(paymentId);
              return;
            }
          }
          await sleep(fast.current ? FAST_POLL_MS : SLOW_POLL_MS);
        }
      })();
    },
    [apply, failNetwork],
  );

  const request = useCallback((): PayRequest | null => {
    const now = latest.current;
    if (!now.addressId || now.total === null || !now.consent || now.lines.length === 0) return null;
    return {
      lines: now.lines,
      promoCode: now.promoCode,
      addressId: now.addressId,
      expectedTotal: now.total,
      idempotencyKey: key.current,
      consent: true,
    };
  }, []);

  const refused = useCallback(
    (reason: PaymentFailReason, message: string) => {
      busy.current = false;
      setStarting(false);
      setOverlay({ kind: "failed", reason, message, paymentId: null });
    },
    [],
  );

  /** Starts the chosen method. Used by Pay and by Try again. */
  const run = useCallback(async () => {
    if (busy.current) return;
    const req = request();
    if (!req) return;
    busy.current = true;
    const { selection: chosen, userId } = latest.current;
    const payer = { userId };

    try {
      if (chosen.kind === "ussd") {
        setPhase({ name: "ussd-bank" });
        busy.current = false;
        return;
      }
      if (chosen.kind === "transfer") {
        setStarting(true);
        const result = await startTransfer(req, payer);
        setStarting(false);
        if (!result.ok) return refused(result.reason, result.message);
        busy.current = false;
        fast.current = false;
        setPhase({ name: "transfer", details: result.details });
        watch(result.details.paymentId);
        return;
      }
      // Card: the shopper is charged at once, so the plane screen starts now
      setOverlay({ kind: "processing" });
      fast.current = true;
      const result = await startCard(req, chosen.cardId, payer);
      if (!result.ok) return refused(result.reason, result.message);
      watch(result.details.paymentId);
    } catch {
      refused("network", "We couldn’t connect right now. You haven’t been charged. Check your connection and try again.");
    }
  }, [request, refused, watch]);

  const pay = useCallback(() => {
    if (phaseRef.current.name !== "invoice") return;
    void run();
  }, [run]);

  const chooseBank = useCallback(
    async (bankId: string) => {
      if (busy.current) return;
      const req = request();
      if (!req) return;
      busy.current = true;
      setStarting(true);
      try {
        const result = await startUssd(req, bankId, { userId: latest.current.userId });
        setStarting(false);
        if (!result.ok) return refused(result.reason, result.message);
        busy.current = false;
        fast.current = false;
        setPhase({ name: "ussd", details: result.details });
        watch(result.details.paymentId);
      } catch {
        refused("network", "We couldn’t connect right now. Check your connection and try again.");
      }
    },
    [request, refused, watch],
  );

  /** "I've sent the money" / "I've dialled the code". */
  const confirmSent = useCallback(async () => {
    const current = phaseRef.current;
    if (current.name !== "transfer" && current.name !== "ussd") return;
    const paymentId = current.details.paymentId;
    setOverlay({ kind: "processing" });
    fast.current = true;
    try {
      await notifyPaid(paymentId, { userId: latest.current.userId });
    } catch {
      /* the loop below checks anyway */
    }
    watch(paymentId);
  }, [watch]);

  /** The shopper's time ran out: ask at once instead of waiting for the next check. */
  const checkNow = useCallback(async () => {
    const current = phaseRef.current;
    if (current.name !== "transfer" && current.name !== "ussd") return;
    try {
      const status = await verifyPayment(current.details.paymentId, { userId: latest.current.userId });
      apply(status, current.details.paymentId);
    } catch {
      /* the watching loop keeps trying */
    }
  }, [apply]);

  const backToInvoice = useCallback(() => {
    watching.current += 1;
    fast.current = false;
    busy.current = false;
    key.current = newKey();
    setStarting(false);
    setOverlay(null);
    setPhase({ name: "invoice" });
  }, []);

  /** "Change payment method": the unused payment is closed and the shopper goes back to choose. */
  const changeMethod = useCallback(() => {
    const current = phaseRef.current;
    if (current.name === "transfer" || current.name === "ussd")
      void cancelPayment(current.details.paymentId, { userId: latest.current.userId }).catch(() => {});
    backToInvoice();
  }, [backToInvoice]);

  /** The failed screen's Close button. */
  const dismiss = useCallback(() => {
    const shown = overlay;
    if (shown?.kind !== "failed") return;
    if (shown.paymentId === null) {
      // Nothing was created. Stay where we are (after asking for the new price, if it changed).
      setOverlay(null);
      if (shown.reason === "price_changed") latest.current.onPriceChanged();
      return;
    }
    backToInvoice();
    if (shown.reason === "price_changed") latest.current.onPriceChanged();
  }, [overlay, backToInvoice]);

  /** The failed screen's Try again button. */
  const tryAgain = useCallback(() => {
    const shown = overlay;
    if (shown?.kind !== "failed") return;
    if (shown.reason === "network" && shown.paymentId) {
      // The payment may have gone through, so check the same one. Never start a second payment.
      setOverlay({ kind: "processing" });
      fast.current = true;
      watch(shown.paymentId);
      return;
    }
    watching.current += 1;
    busy.current = false;
    key.current = newKey();
    setOverlay(null);
    setPhase({ name: "invoice" });
    void run();
  }, [overlay, watch, run]);

  return {
    phase,
    overlay,
    starting,
    pay,
    chooseBank,
    confirmSent,
    checkNow,
    changeMethod,
    dismiss,
    tryAgain,
  };
}

export const canRetry = (reason: PaymentFailReason): boolean =>
  reason === "declined" || reason === "expired" || reason === "not_received" || reason === "network";
