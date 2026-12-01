import type { SpecGroup } from "../../../data/productExtras";
import SectionCard from "./SectionCard";

interface ProductSpecsProps {
  groups: SpecGroup[];
}

// Specifications as one or more tables. A group without rows is skipped.
function ProductSpecs({ groups }: ProductSpecsProps) {
  const filled = groups.filter((g) => g.rows.length > 0);
  if (filled.length === 0) return null;

  return (
    <SectionCard id="specifications" title="Specifications">
      <div className="spec-groups">
        {filled.map((group, i) => (
          <div className="spec-group" key={group.title ?? i}>
            {group.title && <h3 className="spec-group__title">{group.title}</h3>}
            <dl className="spec-group__list">
              {group.rows.map(({ label, value }) => (
                <div className="spec-group__row" key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

export default ProductSpecs;
