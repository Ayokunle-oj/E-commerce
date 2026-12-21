// DEMO ONLY. Lets you choose how the next pretend payment ends, so every screen can be tested.
// Delete this file with the demo. The real Paystack webhook decides the outcome in production.
//
// BROWSER CONSOLE (dev server only):  paymentDemo.setOutcome("success" | "declined" | "not_received")
import { useSyncExternalStore } from "react";

export type DemoOutcome = "success" | "declined" | "not_received";

let outcome: DemoOutcome = "success";
const listeners = new Set<() => void>();

export const getDemoOutcome = () => outcome;

export function setDemoOutcome(next: DemoOutcome) {
  outcome = next;
  listeners.forEach((l) => l());
}

export function useDemoOutcome(): DemoOutcome {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getDemoOutcome,
    getDemoOutcome,
  );
}

if (import.meta.env.DEV && typeof window !== "undefined") {
  (window as unknown as { paymentDemo: unknown }).paymentDemo = {
    setOutcome: setDemoOutcome,
  };
}
