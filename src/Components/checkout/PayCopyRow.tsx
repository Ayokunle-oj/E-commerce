import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { copyText } from "../delivery/copyText";
import "./payCopyRow.css";

interface Props {
  label: string;
  /** What the shopper sees, e.g. "₦13,310". */
  display: string;
  /** What is copied, e.g. "13310". Plain, so a banking app accepts it. */
  copyValue: string;
}

/** One line of the transfer details with its own Copy button. */
function PayCopyRow({ label, display, copyValue }: Props) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    setState((await copyText(copyValue)) ? "copied" : "failed");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2000);
  };

  return (
    <div className="pay-copy-row">
      <div className="pay-copy-row__text">
        <span className="pay-copy-row__label">{label}</span>
        <span className="pay-copy-row__value">{display}</span>
      </div>
      <button
        type="button"
        className={`pay-copy-row__btn${state === "copied" ? " pay-copy-row__btn--done" : ""}`}
        onClick={copy}
        aria-label={`Copy ${label}`}
      >
        {state === "copied" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        <span aria-live="polite">
          {state === "copied" ? "Copied" : state === "failed" ? "Couldn’t copy" : "Copy"}
        </span>
      </button>
    </div>
  );
}

export default PayCopyRow;
