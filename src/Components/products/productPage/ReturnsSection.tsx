import { Undo2 } from "lucide-react";
import type { ReturnsPolicy } from "../../../data/productExtras";
import SectionCard from "./SectionCard";

interface ReturnsSectionProps {
  policy: ReturnsPolicy;
}

function ReturnsSection({ policy }: ReturnsSectionProps) {
  return (
    <SectionCard id="returns" title="Returns and refund policy">
      <p className="pd-section__lead">
        <Undo2 size={18} aria-hidden="true" />
        <span>{policy.summary}</span>
      </p>
      {policy.conditions && policy.conditions.length > 0 && (
        <ul className="plain-list">
          {policy.conditions.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

export default ReturnsSection;
