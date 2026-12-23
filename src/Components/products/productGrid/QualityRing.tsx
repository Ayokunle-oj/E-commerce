import { clampScore, qualityTier } from "../../../data/quality";
import "./QualityRing.css";

function QualityRing({ quality }: { quality: number }) {
  const score = clampScore(quality);
  return (
    <span className={`quality-ring quality-ring--${qualityTier(score)}`} role="img" aria-label={`Quality score ${score} out of 100`}>
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle className="quality-ring__track" cx="18" cy="18" r="15" />
        <circle className="quality-ring__fill" cx="18" cy="18" r="15" pathLength="100" strokeDasharray={`${score} 100`} />
      </svg>
      <span aria-hidden="true">{score}</span>
    </span>
  );
}
export default QualityRing;
