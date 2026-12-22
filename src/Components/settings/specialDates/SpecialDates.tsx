import { useState, type FormEvent } from "react";
import { getDates, isValidDay, saveDates, type SpecialDate } from "../../../services/specialDates";
import "./specialDates.css";

const KINDS = ["Birthday", "Anniversary", "Other"];
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function SpecialDates({ userId }: { userId: string }) {
  const [dates, setDates] = useState<SpecialDate[]>(() => getDates(userId));
  const [kind, setKind] = useState("Birthday");
  const [name, setName] = useState("");
  const [month, setMonth] = useState(1);
  const [day, setDay] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");

  function update(next: SpecialDate[]) {
    if (!saveDates(userId, next)) return setError("Couldn't save. Your browser is blocking storage.");
    setDates(next);
    setError("");
  }

  function add(e: FormEvent) {
    e.preventDefault();
    const label = kind === "Other" ? name.replace(/[<>]/g, "").trim().slice(0, 30) : kind;
    if (!label) return setError("Give the event a name.");
    if (!isValidDay(month, Number(day))) return setError("That day doesn't exist in that month.");
    if (dates.length >= 5) return setError("You can save up to 5 dates.");
    if (kind === "Birthday" && dates.some((d) => d.label === kind)) return setError("Remove your saved birthday first.");
    update([...dates, { id: `${Date.now()}`, label, month, day: Number(day) }]);
    setName("");
    setDay("");
  }

  return (
    <section className="specialDates">
      <h2>Special dates (optional)</h2>
      <p>We use these only to wish you on the day. We never sell them. No year needed, and you can remove them any time.</p>
      <ul>
        {dates.map((d) => (
          <li key={d.id}>
            <span>{d.label}: {d.day} {MONTHS[d.month - 1]}</span>
            <button type="button" onClick={() => update(dates.filter((x) => x.id !== d.id))}>Remove</button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} noValidate>
        <select aria-label="Event type" value={kind} onChange={(e) => setKind(e.target.value)}>
          {KINDS.map((k) => <option key={k}>{k}</option>)}
        </select>
        {kind === "Other" && (
          <input aria-label="Event name" placeholder="Event name" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
        )}
        <select aria-label="Month" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
          {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
        </select>
        <input aria-label="Day" placeholder="Day" inputMode="numeric" maxLength={2} value={day} onChange={(e) => setDay(e.target.value.replace(/\D/g, ""))} />
        <label>
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          I am 18 or older and I agree to Quikit saving this date to send me wishes.
        </label>
        <button type="submit" disabled={!agreed}>Save date</button>
      </form>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
