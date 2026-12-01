import "./sections.css";

interface AdditionalInfoProps {
  rows: { label: string; value: string }[];
}

// Brand, SKU and category, under the delivery information. The SKU follows the chosen variant.
function AdditionalInfo({ rows }: AdditionalInfoProps) {
  if (rows.length === 0) return null;
  return (
    <dl className="additional-info" aria-label="Additional information">
      {rows.map(({ label, value }) => (
        <div className="additional-info__row" key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default AdditionalInfo;
