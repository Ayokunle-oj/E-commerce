import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { copyText } from "./copyText";
import "./copyField.css";

/** A labelled value with a Copy button. Used for the tracking ID and order ID. */
function CopyField({ label, value }: { label: string; value: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    setState((await copyText(value)) ? "copied" : "failed");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2000);
  };

  return (
    <div className="copy-field">
      <div className="copy-field__text">
        <span className="copy-field__label">{label}</span>
        <span className="copy-field__value">{value}</span>
      </div>
      <button type="button" className="copy-field__btn" onClick={copy} aria-label={`Copy ${label}`}>
        {state === "copied" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        <span aria-live="polite">
          {state === "copied" ? "Copied" : state === "failed" ? "Couldn’t copy" : "Copy"}
        </span>
      </button>
    </div>
  );
}

export default CopyField;
