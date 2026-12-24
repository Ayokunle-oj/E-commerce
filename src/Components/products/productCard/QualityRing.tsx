import { ShieldCheck } from "lucide-react";
import { clampScore, qualityTier } from "../../../data/quality";
import "./QualityRing.css";

/** Verified badge with the quality ring around it. The number is shown on the product page. */
function QualityRing({ quality, verified }: { quality?: number; verified?: boolean }) {
  const score = quality === undefined ? 0 : clampScore(quality);
  const label = [verified && "Verified", quality !== undefined && `quality ${score} out of 100`].filter(Boolean).join(", ");
  return (
    <span className={`quality-ring quality-ring--${qualityTier(score)}`} role="img" aria-label={label} title={label}>
      {quality !== undefined && (
        <svg className="quality-ring__svg" viewBox="0 0 36 36" aria-hidden="true">
          <circle className="quality-ring__track" cx="18" cy="18" r="16" />
          <circle className="quality-ring__fill" cx="18" cy="18" r="16" pathLength="100" strokeDasharray={`${score} 100`} />
        </svg>
      )}
      {verified && <ShieldCheck size={11} aria-hidden="true" />}
    </span>
  );
}
export default QualityRing;
