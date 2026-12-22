import { AlertCircle, CheckCircle2, CircleSlash } from "lucide-react";
import type { PurchaseState } from "../../../data/variantUtils";
import "./stockStatus.css";

interface StockStatusProps {
  purchase: PurchaseState;
  canBuy: boolean;
}

function StockStatus({ purchase, canBuy }: StockStatusProps) {
  const { status, stock, missing, hasVariants } = purchase;
  let tone: "ok" | "low" | "out" | "neutral" = "neutral";
  let text: string;
  let hint = "";

  if (!canBuy) {
    tone = "out";
    text = "No longer available";
  } else if (status === "in-stock") {
    tone = "ok";
    text = `In stock (${stock} available)`;
  } else if (status === "low-stock") {
    tone = "low";
    text = `Only ${stock} left`;
  } else if (status === "out-of-stock") {
    tone = "out";
    text = "Out of stock";
    if (hasVariants) hint = "Try another option.";
  } else if (status === "unavailable") {
    tone = "out";
    text = "This combination is not available";
    hint = "Try another option.";
  } else if (stock <= 0) {
    // options still open, and nothing is left in any of them
    tone = "out";
    text = "Currently out of stock";
  } else {
    text = `Choose ${missing.map((m) => m.label.toLowerCase()).join(", ")} to see availability`;
  }

  const Icon =
    tone === "ok"
      ? CheckCircle2
      : tone === "neutral"
        ? CircleSlash
        : AlertCircle;

  return (
    <p
      className={`stock-status stock-status--${tone}`}
      role="status"
      aria-live="polite"
    >
      <Icon size={16} aria-hidden="true" />
      <span>
        {text}
        {hint && <span className="stock-status__hint"> {hint}</span>}
      </span>
    </p>
  );
}

export default StockStatus;
