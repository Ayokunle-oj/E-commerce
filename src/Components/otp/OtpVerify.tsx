import { useEffect, useRef, useState } from "react";
import OtpInput from "./OtpInput";
import type { OtpStatus } from "./OtpStatusMark";
import { useCountdown } from "./useCountdown";
import {
  CODE_LENGTH,
  type CodeChannel,
  type SendCodeResult,
  type VerifyCodeResult,
} from "../../auth/codeService";
import "./otpVerify.css";

const MIN_SPIN_MS = 1400; // the spin is always seen, even when the server answers at once
const TICK_HOLD_MS = 900; // how long the tick stays before the next step
const AUTOFILL_DELAY_MS = 1100; // demo: how long the "message" takes to arrive
const AUTOFILL_STEP_MS = 70; // demo: time between digits appearing

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function mask(channel: CodeChannel, destination: string): string {
  if (channel === "email") {
    const [name = "", domain = ""] = destination.split("@");
    return `${name.slice(0, 1)}${"•".repeat(Math.max(2, Math.min(name.length - 1, 5)))}@${domain}`;
  }
  return `${destination.slice(0, 4)} ••• ••• ${destination.slice(-4)}`;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

interface OtpVerifyProps {
  channel: CodeChannel;
  /** The email, or the phone number in +234... form. */
  destination: string;
  /** What the first send returned. The page sends before it shows this step. */
  firstSend: { cooldownSec: number; demoCode?: string };
  /** Ask for another code. */
  send: () => Promise<SendCodeResult>;
  /** Check a code. */
  verify: (code: string) => Promise<VerifyCodeResult>;
  /** Runs after the tick, with the proof from verify. Say what to do next (log in, next step). */
  onVerified: (token: string) => Promise<{ ok: true } | { ok: false; message: string }>;
  /** Goes back to change the email or number. */
  onChangeDestination: () => void;
  changeLabel: string;
  /** Shown under the boxes while the tick is on screen. */
  successText?: string;
}

// The "enter the code we sent you" step, used by sign up, log in and reset password. The code
// can be typed, pasted, or filled by the phone. As soon as all boxes are full it checks the
// code by itself: boxes merge and spin, then turn into a tick, then onVerified runs.
export default function OtpVerify({
  channel, destination, firstSend, send, verify, onVerified, onChangeDestination, changeLabel, successText = "Verified",
}: OtpVerifyProps) {
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<OtpStatus>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [dead, setDead] = useState(false); // the code was right but the next step failed
  const [resending, setResending] = useState(false);
  const [demoCode, setDemoCode] = useState(firstSend.demoCode);
  const [round, setRound] = useState(0);
  const { left, restart } = useCountdown(firstSend.cooldownSec);
  const mounted = useRef(true);
  const busy = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  async function run(code: string) {
    if (busy.current) return;
    busy.current = true;
    setStatus("verifying");
    setMessage(null);
    try {
      const [result] = await Promise.all([verify(code), pause(MIN_SPIN_MS)]);
      if (!mounted.current) return;
      if (!result.ok) {
        setValue("");
        setMessage(result.message);
        setStatus("error");
        return;
      }
      setStatus("success");
      await pause(TICK_HOLD_MS);
      if (!mounted.current) return;
      const next = await onVerified(result.token);
      if (!mounted.current) return;
      if (!next.ok) {
        setDead(true);
        setValue("");
        setMessage(next.message);
        setStatus("error");
      }
    } catch {
      if (!mounted.current) return;
      setValue("");
      setMessage("We couldn't connect right now. Check your internet connection and try again.");
      setStatus("error");
    } finally {
      busy.current = false;
    }
  }

  function handleChange(next: string) {
    setValue(next);
    setMessage(null);
    if (status === "error") setStatus("idle");
    if (next.length === CODE_LENGTH) void run(next);
  }

  // The timers below must call the newest version of handleChange.
  const latest = useRef(handleChange);
  useEffect(() => {
    latest.current = handleChange;
  });

  // Demo: the "message" arrives and the boxes fill by themselves, one after another.
  useEffect(() => {
    if (!demoCode) return;
    let digits = 0;
    let ticker: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      ticker = setInterval(() => {
        digits += 1;
        latest.current(demoCode.slice(0, digits));
        if (digits >= demoCode.length) clearInterval(ticker);
      }, AUTOFILL_STEP_MS);
    }, AUTOFILL_DELAY_MS);
    return () => {
      clearTimeout(start);
      clearInterval(ticker);
    };
  }, [demoCode, round]);

  // Phones can read the code from the text message (Chrome on Android) and hand it over.
  useEffect(() => {
    if (channel !== "sms" || !("OTPCredential" in window)) return;
    const stop = new AbortController();
    const credentials = navigator.credentials as CredentialsContainer & {
      get(options: unknown): Promise<{ code?: string } | null>;
    };
    credentials
      .get({ otp: { transport: ["sms"] }, signal: stop.signal })
      .then((found) => {
        const code = found?.code?.replace(/\D/g, "").slice(0, CODE_LENGTH);
        if (code) latest.current(code);
      })
      .catch(() => undefined);
    return () => stop.abort();
  }, [channel, round]);

  async function resend() {
    if (left > 0 || resending || busy.current) return;
    setResending(true);
    setMessage(null);
    const result = await send();
    if (!mounted.current) return;
    setResending(false);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setValue("");
    setStatus("idle");
    setDemoCode(result.demoCode);
    setRound((n) => n + 1);
    restart(result.cooldownSec);
  }

  const locked = status === "verifying" || status === "success";
  const caption = status === "verifying" ? "Checking your code…" : status === "success" ? successText : "";

  return (
    <div className="otp-verify">
      <p className="auth-lead otp-verify__lead">
        Enter the {CODE_LENGTH}-digit code we sent {channel === "sms" ? "by text message to" : "to"}{" "}
        <strong>{mask(channel, destination)}</strong>.
      </p>

      <OtpInput value={value} onChange={handleChange} status={status} label="Verification code" autoFocus disabled={dead} />

      <p className="otp-verify__caption" role="status" aria-live="polite">{caption}</p>
      {message && <p className="otp-verify__error" role="alert">{message}</p>}

      <div className="otp-verify__actions">
        {!dead && (
          <button type="button" className="otp-verify__link" onClick={resend} disabled={left > 0 || resending || locked}>
            {resending ? "Sending…" : left > 0 ? `Resend code in ${clock(left)}` : "Resend code"}
          </button>
        )}
        <button type="button" className="otp-verify__link" onClick={onChangeDestination} disabled={locked}>
          {changeLabel}
        </button>
      </div>

      {demoCode && (
        <p className="otp-verify__demo">Demo mode: no message is really sent. The code fills in by itself.</p>
      )}
    </div>
  );
}
