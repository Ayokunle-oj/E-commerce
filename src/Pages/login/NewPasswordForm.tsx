import { useRef, useState, type FormEvent } from "react";
import { PasswordField } from "./AuthField";
import { checkPassword, passwordStrength } from "./authValidation";

interface NewPasswordFormProps {
  /** Saves the password. Returns an error message to show, or null when it worked. */
  onSave: (password: string) => Promise<string | null>;
}

// Choose a new password, typed twice. Used at the end of "forgot password".
export default function NewPasswordForm({ onSave }: NewPasswordFormProps) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const strength = passwordStrength(password);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy.current) return;
    const next = {
      password: checkPassword(password) ?? undefined,
      confirm: !confirm ? "Confirm your password." : confirm !== password ? "Passwords don't match." : undefined,
    };
    setErrors(next);
    setFormError(null);
    if (next.password || next.confirm) return;

    busy.current = true;
    setPending(true);
    try {
      const problem = await onSave(password);
      if (problem) setFormError(problem);
    } catch {
      setFormError("We couldn't connect right now. Check your internet connection and try again.");
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <>
      {formError && <div className="auth-alert" role="alert">{formError}</div>}
      <form className="auth-form" onSubmit={submit} noValidate>
        <PasswordField
          label="New password"
          autoComplete="new-password"
          value={password}
          onChange={(v) => { setPassword(v); setErrors((c) => ({ ...c, password: undefined })); }}
          error={errors.password}
        >
          {password ? (
            <div className="auth-strength" data-level={strength.level}>
              <div className="auth-strength__bars" aria-hidden="true"><span /><span /><span /><span /></div>
              <p className="auth-strength__text">Password strength: <strong aria-live="polite">{strength.label}</strong></p>
            </div>
          ) : (
            <p className="auth-field__hint">Use at least 12 characters. A phrase of several words works well.</p>
          )}
        </PasswordField>
        <PasswordField
          label="Confirm new password"
          autoComplete="new-password"
          value={confirm}
          onChange={(v) => { setConfirm(v); setErrors((c) => ({ ...c, confirm: undefined })); }}
          error={errors.confirm}
        />
        <button type="submit" className="auth-btn auth-btn--primary" disabled={pending} aria-busy={pending || undefined}>
          {pending ? "Saving…" : "Save password and log in"}
        </button>
      </form>
    </>
  );
}
