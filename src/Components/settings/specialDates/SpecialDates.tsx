import { useState, type FormEvent } from "react";
import {
  getDates,
  isValidDay,
  saveDates,
  type SpecialDate,
} from "../../../services/specialDates";
import "./specialDates.css";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export default function SpecialDates({ userId }: { userId: string }) {
  const [dates, setDates] = useState<SpecialDate[]>(() =>
    getDates(userId).filter((d) => d.label === "Birthday"),
  );
  const [month, setMonth] = useState(1);
  const [day, setDay] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");

  function update(next: SpecialDate[]) {
    if (!saveDates(userId, next))
      return setError("Couldn't save. Your browser is blocking storage.");
    setDates(next);
    setError("");
  }

  function add(e: FormEvent) {
    e.preventDefault();
    if (!isValidDay(month, Number(day)))
      return setError("That day doesn't exist in that month.");
    update([
      { id: `${Date.now()}`, label: "Birthday", month, day: Number(day) },
    ]);
    setDay("");
  }

  return (
    <section className="specialDates">
      <h2>Your birthday (optional)</h2>
      <p>
        We use it only to wish you on the day. We never sell it. No year needed,
        and you can remove it any time.
      </p>
      <ul>
        {dates.map((d) => (
          <li key={d.id}>
            <span>
              {d.label}: {d.day} {MONTHS[d.month - 1]}
            </span>
            <button
              type="button"
              onClick={() => update(dates.filter((x) => x.id !== d.id))}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      {dates.length === 0 && (
        <form onSubmit={add} noValidate>
          <select
            aria-label="Month"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
          <input
            aria-label="Day"
            placeholder="Day"
            inputMode="numeric"
            maxLength={2}
            value={day}
            onChange={(e) => setDay(e.target.value.replace(/\D/g, ""))}
          />
          <label>
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            I am 18 or older and I agree to Quikit saving my birthday to send me
            wishes.
          </label>
          <button type="submit" disabled={!agreed}>
            Save birthday
          </button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
