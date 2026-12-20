import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { BRAND_NAME } from "../../data/brand";
import { useAuth } from "../../auth/authContext";
import { sendCode, verifyCode, type CodeChannel } from "../../auth/codeService";
import OtpVerify from "../../Components/otp/OtpVerify";
import AuthShell from "./AuthShell";
import { AuthField, SocialButtons } from "./AuthField";
import { readIdentifier } from "./authValidation";

interface CodeLoginFormProps {
  /** The page's router state, so "Create an account" keeps the way back to where they were. */
  state: unknown;
  onUsePassword: () => void;
  onGoogle?: () => void;
  onApple?: () => void;
}

interface Sent {
  channel: CodeChannel;
  target: string;
  first: { cooldownSec: number; demoCode?: string };
}

// Log in with a code sent to an email or phone number. No password.
export default function CodeLoginForm({ state, onUsePassword, onGoogle, onApple }: CodeLoginFormProps) {
  const { signInWithToken } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState<Sent | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    const read = readIdentifier(identifier);
    setFormError(null);
    if (!read.ok) {
      setError(read.message);
      return;
    }
    setError(undefined);
    setPending(true);
    const channel: CodeChannel = read.id.kind === "email" ? "email" : "sms";
    const result = await sendCode({ purpose: "login", channel, target: read.id.value });
    setPending(false);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    setSent({ channel, target: read.id.value, first: { cooldownSec: result.cooldownSec, demoCode: result.demoCode } });
  }

  if (sent) {
    const { channel, target } = sent;
    return (
      <AuthShell title="Enter your code" subtitle="We sent you a code to log in.">
        <OtpVerify
          channel={channel}
          destination={target}
          firstSend={sent.first}
          send={() => sendCode({ purpose: "login", channel, target })}
          verify={(code) => verifyCode({ purpose: "login", target }, code)}
          onVerified={async (token) => {
            const result = await signInWithToken(token);
            return result.ok ? { ok: true } : { ok: false, message: result.message };
          }}
          onChangeDestination={() => setSent(null)}
          changeLabel={channel === "email" ? "Use a different email" : "Use a different number"}
          successText="Verified. Logging you in…"
        />
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Welcome back" subtitle="Log in to continue your shopping.">
      <SocialButtons onGoogle={onGoogle} onApple={onApple} />

      {formError && <div className="auth-alert" role="alert">{formError}</div>}

      <form className="auth-form" onSubmit={submit} noValidate>
        <AuthField
          label="Email or phone number"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={identifier}
          hint="We will send you a 6-digit code. No password needed."
          onChange={(v) => { setIdentifier(v); setError(undefined); }}
          error={error}
        />
        <button type="submit" className="auth-btn auth-btn--primary" disabled={pending} aria-busy={pending || undefined}>
          {pending ? "Sending code…" : "Send me a code"}
        </button>
      </form>

      <p className="auth-switch">
        <button type="button" className="auth-link auth-link--button" onClick={onUsePassword}>
          Log in with a password instead
        </button>
      </p>
      <p className="auth-switch">
        New to {BRAND_NAME}? <Link to="/signup" state={state} className="auth-link">Create an account</Link>
      </p>
      <p className="auth-legal">
        By continuing you agree to our <Link to="/terms" className="auth-link">Terms</Link> and{" "}
        <Link to="/privacy" className="auth-link">Privacy Policy</Link>.
      </p>
    </AuthShell>
  );
}
