import {
  useEffect,
  useRef,
  type ChangeEvent,
  type ClipboardEvent,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import OtpStatusMark, { type OtpStatus } from "./OtpStatusMark";
import "./otpInput.css";

interface OtpInputProps {
  /** The digits typed so far, in order, with no gaps. */
  value: string;
  onChange: (value: string) => void;
  status: OtpStatus;
  /** Read out to screen readers, like "Verification code". */
  label: string;
  length?: number;
  autoFocus?: boolean;
  disabled?: boolean;
}

// The row of code boxes. Typing, pasting, backspace and the phone's own "fill the code"
// suggestion all work. When status is "verifying" the boxes slide together and spin; "success"
// turns them into a tick. The animation is all in otpInput.css and otpStatusMark.css.
export default function OtpInput({ value, onChange, status, label, length = 6, autoFocus, disabled }: OtpInputProps) {
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const previous = useRef<OtpStatus>(status);
  const locked = disabled || status === "verifying" || status === "success";

  const focusAt = (i: number) => boxes.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  // After a wrong code the boxes are emptied: put the cursor back in the first one.
  useEffect(() => {
    if (previous.current === "verifying" && status === "error") boxes.current[0]?.focus();
    previous.current = status;
  }, [status]);

  function handleChange(i: number, e: ChangeEvent<HTMLInputElement>) {
    const digits = e.target.value.replace(/\D/g, "");
    if (!digits) {
      onChange(value.slice(0, i)); // a box was emptied
      return;
    }
    // One digit typed, or a whole code pasted or auto-filled into one box.
    const next = (value.slice(0, i) + digits).slice(0, length);
    onChange(next);
    focusAt(next.length);
  }

  function handleKeyDown(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !value[i] && i > 0) {
      e.preventDefault();
      onChange(value.slice(0, i - 1));
      focusAt(i - 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusAt(i - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusAt(i + 1);
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!digits) return;
    onChange(digits);
    focusAt(digits.length);
  }

  // Boxes are filled in order, so a tap on a later box lands on the next empty one.
  function handleFocus(i: number, e: FocusEvent<HTMLInputElement>) {
    if (i > value.length) focusAt(value.length);
    else e.target.select();
  }

  return (
    <div className="otp" data-status={status}>
      <div className="otp__boxes" role="group" aria-label={label}>
        {Array.from({ length }, (_, i) => (
          <input
            key={i}
            ref={(el) => {
              boxes.current[i] = el;
            }}
            className="otp__box"
            style={{ "--i": i } as CSSProperties}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="one-time-code"
            autoFocus={autoFocus && i === 0}
            aria-label={`${label}, digit ${i + 1} of ${length}`}
            aria-invalid={status === "error" ? true : undefined}
            value={value[i] ?? ""}
            disabled={locked}
            onChange={(e) => handleChange(i, e)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onPaste={handlePaste}
            onFocus={(e) => handleFocus(i, e)}
          />
        ))}
      </div>
      <OtpStatusMark status={status} />
    </div>
  );
}
