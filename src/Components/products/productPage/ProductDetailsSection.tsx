import { Check } from "lucide-react";
import type { SpecRow } from "../../../data/productExtras";
import SectionCard from "./SectionCard";

interface ProductDetailsSectionProps {
  features?: string[];
  rows: SpecRow[];
}

function ProductDetailsSection({ features = [], rows }: ProductDetailsSectionProps) {
  if (features.length === 0 && rows.length === 0) return null;
  return (
    <SectionCard id="details" title="Product details">
      {features.length > 0 && (
        <ul className="feature-list">
          {features.map((f) => (
            <li key={f}>
              <Check size={16} aria-hidden="true" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      )}
      {rows.length > 0 && (
        <dl className="spec-group__list">
          {rows.map(({ label, value }) => (
            <div className="spec-group__row" key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </SectionCard>
  );
}

export default ProductDetailsSection;
