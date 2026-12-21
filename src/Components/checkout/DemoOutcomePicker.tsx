import { setDemoOutcome, useDemoOutcome, type DemoOutcome } from "../../services/paymentDemo";
import "./demoOutcomePicker.css";

const OPTIONS: { value: DemoOutcome; label: string }[] = [
  { value: "success", label: "Payment succeeds" },
  { value: "declined", label: "Payment is declined" },
  { value: "not_received", label: "Transfer not received" },
];

/**
 * DEMO ONLY, and only on the dev server (it is not in the production build).
 * Chooses how the next pretend payment ends, so the success and failed screens can be tested.
 * Delete this file with the demo.
 */
function DemoOutcomePicker() {
  const outcome = useDemoOutcome();
  if (!import.meta.env.DEV) return null;
  return (
    <label className="demo-outcome">
      <span className="demo-outcome__label">Demo: next payment</span>
      <select
        className="demo-outcome__select"
        value={outcome}
        onChange={(e) => setDemoOutcome(e.target.value as DemoOutcome)}
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export default DemoOutcomePicker;
