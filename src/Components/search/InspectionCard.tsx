import { Check, ShieldCheck, X } from "lucide-react";
import { clampScore, qualityTier } from "../../data/quality";
import "./inspectionCard.css";

interface InspectionCardProps {
  quality?: number; // 0 to 100, from a real inspection
  checks: { label: string; passed: boolean }[];
  note?: string;
  checkedOn: string; // "YYYY-MM-DD"
}

const dateFormat = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function formatDate(iso: string) {
  const date = new Date(`${iso}T12:00:00`);
  return Number.isNaN(date.getTime()) ? iso : dateFormat.format(date);
}

// "Inspection details": the quality score bar, each check as passed / failed, and the date.
// Self-contained on purpose, so it looks the same whatever else is in the project.
function InspectionCard({ quality, checks, note, checkedOn }: InspectionCardProps) {
  const score = quality === undefined ? undefined : clampScore(quality);
  const tier = score === undefined ? undefined : qualityTier(score);

  return (
    <section className="inspection-card" aria-labelledby="inspection-card-title">
      <h2 className="inspection-card__title" id="inspection-card-title">
        <ShieldCheck size={20} aria-hidden="true" />
        Inspection details
      </h2>

      {score !== undefined && tier && (
        <div
          className="inspection-card__meter"
          role="meter"
          aria-label="Quality score"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={score}
        >
          <span className="inspection-card__meter-label">Quality score</span>
          <span className="inspection-card__track">
            <span
              className={`inspection-card__fill inspection-card__fill--${tier}`}
              style={{ transform: `scaleX(${score / 100})` }}
            />
          </span>
          <span className={`inspection-card__value inspection-card__value--${tier}`}>
            {score}%
          </span>
        </div>
      )}

      <ul className="inspection-card__checks">
        {checks.map(({ label, passed }) => (
          <li className="inspection-card__check" key={label}>
            {passed ? (
              <Check className="inspection-card__pass" size={16} aria-hidden="true" />
            ) : (
              <X className="inspection-card__fail" size={16} aria-hidden="true" />
            )}
            <span>
              {label}
              <span className="inspection-card__sr">{passed ? ": passed" : ": failed"}</span>
            </span>
          </li>
        ))}
      </ul>

      {note && <p className="inspection-card__note">{note}</p>}
      <p className="inspection-card__date">Checked by Fimba Go on {formatDate(checkedOn)}</p>
    </section>
  );
}

export default InspectionCard;
