import RatingStars from "../../productCard/RatingStars";
import type { ReviewSummary, StarRating } from "../../../../types/review";

interface ReviewSummaryCardProps {
  summary: ReviewSummary;
}

const ROWS: StarRating[] = [5, 4, 3, 2, 1];

// Average, total and how many people gave each star
function ReviewSummaryCard({ summary }: ReviewSummaryCardProps) {
  const { average, total, distribution } = summary;
  return (
    <div className="review-summary">
      <div className="review-summary__score">
        <p className="review-summary__average">{average.toFixed(1)}</p>
        <RatingStars rating={average} size={18} />
        <p className="review-summary__total">
          Based on {total.toLocaleString("en")} {total === 1 ? "review" : "reviews"}
        </p>
      </div>

      <ul className="review-summary__bars" aria-label="Rating breakdown">
        {ROWS.map((star) => {
          const count = distribution[star];
          const percent = total > 0 ? (count / total) * 100 : 0;
          return (
            <li className="review-summary__row" key={star}>
              <span className="review-summary__star">{star} star</span>
              <span className="review-summary__track" aria-hidden="true">
                <span className="review-summary__fill" style={{ width: `${percent}%` }} />
              </span>
              <span className="review-summary__percent">
                {Math.round(percent)}%
                <span className="review-summary__sr">
                  {" "}
                  ({count} {count === 1 ? "review" : "reviews"})
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default ReviewSummaryCard;
