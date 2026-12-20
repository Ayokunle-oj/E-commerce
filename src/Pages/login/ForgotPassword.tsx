import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../auth/authContext";
import { returnPathFrom } from "../../auth/returnPath";
import { sendCode, verifyCode, type CodeChannel } from "../../auth/codeService";
import OtpVerify from "../../Components/otp/OtpVerify";
import AuthShell from "./AuthShell";
import { AuthField } from "./AuthField";
import NewPasswordForm from "./NewPasswordForm";
import { readIdentifier } from "./authValidation";

type Step =
  | { name: "identify" }
  | { name: "verify"; channel: CodeChannel; target: string; first: { cooldownSec: number; demoCode?: string } }
  | { name: "password"; token: string };

// Forgot password: give an email or phone number, enter the code we send, choose a new password.
// Whether or not the account exists, the page behaves the same, so it cannot be used to find out
// who is registered.
export default function ForgotPassword() {
  const { user, resetPassword } = useAuth();
  const { state } = useLocation();
  const [step, setStep] = useState<Step>({ name: "identify" });
  const [identifier, setIdentifier] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // Signed in (including right after saving the new password): back to where they came from.
  if (user) return <Navigate to={returnPathFrom(state)} replace />;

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
    const result = await sendCode({ purpose: "reset", channel, target: read.id.value });
    setPending(false);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    setStep({
      name: "verify",
      channel,
      target: read.id.value,
      first: { cooldownSec: result.cooldownSec, demoCode: result.demoCode },
    });
  }

  if (step.name === "verify") {
    const { channel, target } = step;
    return (
      <AuthShell title="Enter your code" subtitle="We sent it so you can reset your password.">
        <OtpVerify
          channel={channel}
          destination={target}
          firstSend={step.first}
          send={() => sendCode({ purpose: "reset", channel, target })}
          verify={(code) => verifyCode({ purpose: "reset", target }, code)}
          onVerified={async (token) => {
            setStep({ name: "password", token });
            return { ok: true };
          }}
          onChangeDestination={() => setStep({ name: "identify" })}
          changeLabel={channel === "email" ? "Use a different email" : "Use a different number"}
          successText="Verified"
        />
      </AuthShell>
    );
  }

  if (step.name === "password") {
    const { token } = step;
    return (
      <AuthShell title="Choose a new password" subtitle="Then we will log you in.">
        <NewPasswordForm
          onSave={async (password) => {
            const result = await resetPassword(token, password);
            return result.ok ? null : result.message;
          }}
        />
        <p className="auth-switch">
          <Link to="/login" state={state} className="auth-link">Back to log in</Link>
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Forgot your password?" subtitle="Enter your email or phone number and we will send you a code.">
      {formError && <div className="auth-alert" role="alert">{formError}</div>}

      <form className="auth-form" onSubmit={submit} noValidate>
        <AuthField
          label="Email or phone number"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={identifier}
          onChange={(v) => { setIdentifier(v); setError(undefined); }}
          error={error}
        />
        <button type="submit" className="auth-btn auth-btn--primary" disabled={pending} aria-busy={pending || undefined}>
          {pending ? "Sending code…" : "Send me a code"}
        </button>
      </form>

      <p className="auth-switch">
        Remembered it? <Link to="/login" state={state} className="auth-link">Log in</Link>
      </p>
    </AuthShell>
  );
}
