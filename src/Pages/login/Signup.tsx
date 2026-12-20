import { useRef, useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { BRAND_NAME } from "../../data/brand";
import { useAuth } from "../../auth/authContext";
import { returnPathFrom } from "../../auth/returnPath";
import { sendCode, verifyCode, type CodeChannel } from "../../auth/codeService";
import OtpVerify from "../../Components/otp/OtpVerify";
import ChannelChoice from "../../Components/otp/ChannelChoice";
import AuthShell from "./AuthShell";
import { AuthField, PasswordField, SocialButtons } from "./AuthField";
import {
  checkEmail, checkNamePart, checkPassword, checkPhone, normalizeEmail, normalizePhone, passwordStrength,
} from "./authValidation";

interface SignupProps {
  onGoogle?: () => void;
  onApple?: () => void;
}

// What was typed, kept while the customer enters the code.
interface Pending {
  values: { fullName: string; email: string; phone?: string; password: string };
  channel: CodeChannel;
  target: string;
  first: { cooldownSec: number; demoCode?: string };
}

type Field = "firstName" | "lastName" | "email" | "phone" | "password" | "confirm" | "terms";

const tidy = (s: string) => s.normalize("NFC").replace(/\s+/g, " ").trim();

export default function Signup({ onGoogle, onApple }: SignupProps) {
  const { user, signUp } = useAuth();
  const { state } = useLocation();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [wantsSms, setWantsSms] = useState(false);
  const [verifying, setVerifying] = useState<Pending | null>(null);
  const busy = useRef(false);

  // Signed in (including right after creating the account): go back to where the customer came from.
  if (user) return <Navigate to={returnPathFrom(state)} replace />;

  // The code goes to the phone only if the customer chose that and typed a usable number.
  const phoneTarget = normalizePhone(phone);
  const channel: CodeChannel = wantsSms && phoneTarget ? "sms" : "email";

  const clear = (f: Field) => setErrors((c) => ({ ...c, [f]: undefined }));
  const strength = passwordStrength(password);
  const mismatch = confirm && confirm !== password ? "Passwords don't match." : undefined;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy.current) return;
    const fullName = `${tidy(firstName)} ${tidy(lastName)}`;
    const next: Partial<Record<Field, string>> = {
      firstName: checkNamePart(firstName, "first") ?? undefined,
      lastName: checkNamePart(lastName, "last") ?? undefined,
      email: checkEmail(email) ?? undefined,
      phone: checkPhone(phone) ?? undefined,
      password: checkPassword(password, email, fullName) ?? undefined,
      confirm: !confirm ? "Confirm your password." : confirm !== password ? "Passwords don't match." : undefined,
      terms: terms ? undefined : "Please accept the Terms and Privacy Policy to continue.",
    };
    setErrors(next);
    setFormError(null);
    if (Object.values(next).some(Boolean)) return;

    busy.current = true;
    setPending(true);
    try {
      // Nothing is created yet. First prove the email or phone number is theirs.
      const cleanEmail = normalizeEmail(email);
      const target = channel === "sms" && phoneTarget ? phoneTarget : cleanEmail;
      const sent = await sendCode({ purpose: "signup", channel, target });
      if (!sent.ok) {
        setFormError(sent.message);
        return;
      }
      setVerifying({
        values: { fullName, email: cleanEmail, phone: phone.trim() || undefined, password },
        channel,
        target,
        first: { cooldownSec: sent.cooldownSec, demoCode: sent.demoCode },
      });
    } catch {
      setFormError("We couldn't connect right now. Check your internet connection and try again.");
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  if (verifying) {
    const { values, channel: via, target } = verifying;
    return (
      <AuthShell title={via === "email" ? "Verify your email" : "Verify your number"} subtitle="One quick step to finish your account.">
        <OtpVerify
          channel={via}
          destination={target}
          firstSend={verifying.first}
          send={() => sendCode({ purpose: "signup", channel: via, target })}
          verify={(code) => verifyCode({ purpose: "signup", target }, code)}
          onVerified={async (token) => {
            // The code was right. Create the account, which also logs the customer in.
            const result = await signUp({ ...values, verifyToken: token });
            if (!result.ok) {
              setVerifying(null);
              setFormError(result.message);
              return { ok: false, message: result.message };
            }
            return { ok: true };
          }}
          onChangeDestination={() => setVerifying(null)}
          changeLabel="Go back and change my details"
          successText="Verified. Creating your account…"
        />
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Create an account" subtitle={`Join ${BRAND_NAME} and shop the simple way.`}>
      <SocialButtons onGoogle={onGoogle} onApple={onApple} />

      {formError && <div className="auth-alert" role="alert">{formError}</div>}

      <form className="auth-form" onSubmit={submit} noValidate>
        <div className="auth-form__pair">
          <AuthField label="First name" autoComplete="given-name" value={firstName} maxLength={60}
            onChange={(v) => { setFirstName(v); clear("firstName"); }} error={errors.firstName} />
          <AuthField label="Last name" autoComplete="family-name" value={lastName} maxLength={60}
            onChange={(v) => { setLastName(v); clear("lastName"); }} error={errors.lastName} />
        </div>
        <AuthField label="Email address" type="email" inputMode="email" autoComplete="email"
          autoCapitalize="none" spellCheck={false} value={email} maxLength={254}
          onChange={(v) => { setEmail(v); clear("email"); }} error={errors.email} />
        <AuthField label="Phone number (optional)" type="tel" inputMode="tel" autoComplete="tel" value={phone} maxLength={24}
          hint="You can add or change this later in your account."
          onChange={(v) => { setPhone(v); clear("phone"); }} error={errors.phone} />

        <ChannelChoice value={channel} onChange={(c) => setWantsSms(c === "sms")} smsEnabled={phoneTarget !== null} />

        <PasswordField label="Password" autoComplete="new-password" value={password}
          onChange={(v) => { setPassword(v); clear("password"); }} error={errors.password}>
          {password ? (
            <div className="auth-strength" data-level={strength.level}>
              <div className="auth-strength__bars" aria-hidden="true"><span /><span /><span /><span /></div>
              <p className="auth-strength__text">Password strength: <strong aria-live="polite">{strength.label}</strong></p>
            </div>
          ) : (
            <p className="auth-field__hint">Use at least 12 characters. A phrase of several words works well.</p>
          )}
        </PasswordField>

        <PasswordField label="Confirm password" autoComplete="new-password" value={confirm}
          onChange={(v) => { setConfirm(v); clear("confirm"); }} error={errors.confirm ?? mismatch} />

        <div className="auth-field">
          <label className="auth-check">
            <input type="checkbox" checked={terms} onChange={(e) => { setTerms(e.target.checked); clear("terms"); }}
              aria-invalid={errors.terms ? true : undefined} />
            <span>
              I agree to the <Link to="/terms" className="auth-link">Terms and Conditions</Link> and have read
              the <Link to="/privacy" className="auth-link">Privacy Policy</Link>.
            </span>
          </label>
          {errors.terms && <p className="auth-field__error" role="alert">{errors.terms}</p>}
        </div>

        <button type="submit" className="auth-btn auth-btn--primary" disabled={pending} aria-busy={pending || undefined}>
          {pending ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="auth-switch">
        Have an account? <Link to="/login" state={state} className="auth-link">Log in here</Link>
      </p>
    </AuthShell>
  );
}
