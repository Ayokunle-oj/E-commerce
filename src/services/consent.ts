export interface Consent { analytics: boolean; ads: boolean }
const KEY = "quikit-consent";

export function getConsent(): Consent {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return { analytics: v?.analytics === true, ads: v?.ads === true };
  } catch { return { analytics: false, ads: false }; }
}

/** Check getConsent() before loading any analytics or ad script. */
export function saveConsent(consent: Consent): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(consent)); return true; }
  catch { return false; }
}
