import { BadgeCheck, CircleCheck, CircleX } from "lucide-react";
import type { Inspection } from "../../../data/productExtras";

interface InspectionDetailsProps {
  quality?: number;
  inspection: Inspection;
}

const dateFormat = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function InspectionDetails({ quality, inspection }: InspectionDetailsProps) {
  const checkedAt = new Date(inspection.checkedOn);
  const checkedLabel = Number.isNaN(checkedAt.getTime())
    ? inspection.checkedOn
    : dateFormat.format(checkedAt);

  return (
    <section className="pd-section" aria-labelledby="inspection-title">
      <h2 className="pd-section__title" id="inspection-title">
        Quality check
      </h2>
      <p className="pd-section__lead">
        <BadgeCheck size={18} aria-hidden="true" />
        <span>
          Checked by Fimba Go on <strong>{checkedLabel}</strong>
          {quality !== undefined && (
            <>
              {" "}
              with a quality score of <strong>{quality}/100</strong>
            </>
          )}
          .
        </span>
      </p>
      <ul className="inspection-checks">
        {inspection.checks.map(({ label, passed }) => (
          <li key={label}>
            {passed ? (
              <CircleCheck
                className="inspection-checks__pass"
                size={17}
                aria-hidden="true"
              />
            ) : (
              <CircleX
                className="inspection-checks__fail"
                size={17}
                aria-hidden="true"
              />
            )}
            <span>{label}</span>
          </li>
        ))}
      </ul>
      {inspection.note && <p className="inspection-details__note">{inspection.note}</p>}
    </section>
  );
}

export default InspectionDetails;
