import "./otpStatusMark.css";

export type OtpStatus = "idle" | "verifying" | "success" | "error";

// Sits on top of the code boxes. While checking: a ring that spins. When the code is right:
// a green circle with a tick that draws itself. Hidden otherwise.
export default function OtpStatusMark({ status }: { status: OtpStatus }) {
  return (
    <span className="otp-mark" data-status={status} aria-hidden="true">
      <span className="otp-mark__ring">
        <span className="otp-mark__spin" />
      </span>
      <span className="otp-mark__disc">
        <svg viewBox="0 0 24 24" width="26" height="26" focusable="false">
          <path className="otp-mark__tick" d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" />
        </svg>
      </span>
    </span>
  );
}
