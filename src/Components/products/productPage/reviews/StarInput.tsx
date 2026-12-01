import { useId } from "react";
import { Star } from "lucide-react";

interface StarInputProps {
  value: number; // 0 means nothing chosen yet
  onChange: (value: number) => void;
  invalid?: boolean;
  describedBy?: string;
}

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

// Five real radio buttons drawn as stars: arrow keys and screen readers work out of the box.
function StarInput({ value, onChange, invalid, describedBy }: StarInputProps) {
  const name = useId();
  return (
    <div className="star-input">
      <div
        className={`star-input__group${invalid ? " star-input__group--invalid" : ""}`}
        role="radiogroup"
        aria-label="Your rating"
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <label className="star-input__star" key={n}>
            <input
              className="star-input__input"
              type="radio"
              name={name}
              value={n}
              checked={value === n}
              aria-label={`${n} ${n === 1 ? "star" : "stars"}, ${LABELS[n]}`}
              onChange={() => onChange(n)}
            />
            <Star
              size={32}
              className={n <= value ? "star-input__icon star-input__icon--on" : "star-input__icon"}
              fill="currentColor"
              stroke="none"
              aria-hidden="true"
            />
          </label>
        ))}
      </div>
      <span className="star-input__label" aria-hidden="true">
        {LABELS[value] ?? ""}
      </span>
    </div>
  );
}

export default StarInput;
