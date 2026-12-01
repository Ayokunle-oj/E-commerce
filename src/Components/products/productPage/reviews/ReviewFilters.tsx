import { Camera, Star } from "lucide-react";
import type { ReviewFilter, ReviewSummary } from "../../../../types/review";

interface ReviewFiltersProps {
  summary: ReviewSummary;
  value: ReviewFilter;
  onChange: (filter: ReviewFilter) => void;
}

function ReviewFilters({ summary, value, onChange }: ReviewFiltersProps) {
  const chips: { id: ReviewFilter; label: string; count: number; photo?: boolean; star?: boolean }[] = [
    { id: "all", label: "All", count: summary.total },
    { id: "5", label: "5", count: summary.distribution[5], star: true },
    { id: "4", label: "4", count: summary.distribution[4], star: true },
    { id: "3", label: "3", count: summary.distribution[3], star: true },
    { id: "2", label: "2", count: summary.distribution[2], star: true },
    { id: "1", label: "1", count: summary.distribution[1], star: true },
    { id: "photos", label: "With photos", count: summary.withPhotos, photo: true },
  ];

  return (
    <div className="review-filters" role="group" aria-label="Filter reviews">
      {chips.map((chip) => (
        <button
          type="button"
          key={chip.id}
          className="review-filters__chip"
          aria-pressed={value === chip.id}
          aria-label={
            chip.star
              ? `${chip.label} star reviews, ${chip.count}`
              : `${chip.label} reviews, ${chip.count}`
          }
          onClick={() => onChange(chip.id)}
        >
          {chip.star && <Star size={14} fill="currentColor" stroke="none" aria-hidden="true" />}
          {chip.photo && <Camera size={14} aria-hidden="true" />}
          <span aria-hidden="true">
            {chip.label} ({chip.count})
          </span>
        </button>
      ))}
    </div>
  );
}

export default ReviewFilters;
