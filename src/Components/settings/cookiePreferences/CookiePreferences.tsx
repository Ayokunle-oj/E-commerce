import { useState } from "react";
import { getConsent, saveConsent, type Consent } from "../../../services/consent";
import "./cookiePreferences.css";

const OPTIONAL = [["analytics", "Analytics cookies"], ["ads", "Advertising cookies"]] as const;

export default function CookiePreferences() {
  const [consent, setConsent] = useState<Consent>(getConsent);
  const [note, setNote] = useState("");

  function choose(next: Consent) {
    setConsent(next);
    setNote(saveConsent(next) ? "Choice saved" : "Couldn't save. Your browser is blocking storage.");
  }

  return (
    <section className="cookiePrefs">
      <h2>Cookie preferences</h2>
      <p>Quikit uses browser storage to keep the app working. We don't use analytics or advertising cookies today. If we add them, they stay off unless you turn them on.</p>
      <div className="cookiePrefs__all">
        <button type="button" onClick={() => choose({ analytics: true, ads: true })}>Accept all</button>
        <button type="button" onClick={() => choose({ analytics: false, ads: false })}>Reject all</button>
      </div>
      <label>Essential storage <span>Always on</span></label>
      {OPTIONAL.map(([key, label]) => (
        <label key={key}>
          {label}
          <input type="checkbox" role="switch" checked={consent[key]}
            onChange={(e) => choose({ ...consent, [key]: e.target.checked })} />
        </label>
      ))}
      <p role="status">{note}</p>
    </section>
  );
}
