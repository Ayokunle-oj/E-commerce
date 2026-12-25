import type { MouseEvent } from "react";
import { useNavigate } from "react-router-dom";

/**
 * A real "back": returns to the previous screen instead of opening a new copy of one,
 * which is what causes back-button loops. `fallback` is used when there is no earlier
 * screen in the app, for example when the page was opened from a shared link.
 */
export function useGoBack(fallback: string) {
  const navigate = useNavigate();
  return (event?: MouseEvent) => {
    // Let "open in new tab" clicks on a link behave normally.
    if (event && (event.ctrlKey || event.metaKey || event.shiftKey)) return;
    event?.preventDefault();
    // React Router numbers the history entries; 0 is the first one in this tab.
    if ((window.history.state?.idx ?? 0) > 0) navigate(-1);
    else navigate(fallback, { replace: true });
  };
}
