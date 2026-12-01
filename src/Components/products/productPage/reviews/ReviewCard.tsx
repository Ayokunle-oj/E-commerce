import { useState } from "react";
import { BadgeCheck, ThumbsUp } from "lucide-react";
import RatingStars from "../../productCard/RatingStars";
import Avatar from "../../../Ui/Avatar";
import type { Review } from "../../../../types/review";

interface ReviewCardProps {
  review: Review;
  marked: boolean; // this person already marked it helpful
  isOwn: boolean;
  onToggleHelpful: (review: Review) => Promise<void>;
  onOpenPhoto: (review: Review, index: number) => void;
}

const dateFormat = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function ReviewCard({ review, marked, isOwn, onToggleHelpful, onOpenPhoto }: ReviewCardProps) {
  const [pending, setPending] = useState(false);

  async function handleHelpful() {
    if (pending) return;
    setPending(true);
    try {
      await onToggleHelpful(review);
    } finally {
      setPending(false);
    }
  }

  return (
    <li className="review-card">
      <header className="review-card__head">
        <Avatar name={review.authorName} url={review.authorAvatar} />
        <div className="review-card__who">
          <p className="review-card__name">{review.authorName}</p>
          <p className="review-card__date">
            <time dateTime={review.createdAt}>{dateFormat.format(new Date(review.createdAt))}</time>
          </p>
        </div>
        {review.verifiedPurchase && (
          <span className="review-card__verified">
            <BadgeCheck size={14} aria-hidden="true" />
            Verified purchase
          </span>
        )}
      </header>

      <div className="review-card__rating">
        <RatingStars rating={review.rating} size={14} />
        <h3 className="review-card__title">{review.title}</h3>
      </div>
      {review.variantLabel && <p className="review-card__variant">{review.variantLabel}</p>}

      <p className="review-card__body">{review.body}</p>

      {review.images.length > 0 && (
        <ul className="review-card__photos">
          {review.images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                className="review-card__photo"
                aria-label={`Open photo ${i + 1} of ${review.images.length} from ${review.authorName}`}
                onClick={() => onOpenPhoto(review, i)}
              >
                <img src={src} alt="" loading="lazy" draggable={false} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <footer className="review-card__foot">
        <button
          type="button"
          className="review-card__helpful"
          aria-pressed={marked}
          disabled={pending || isOwn}
          title={isOwn ? "You cannot mark your own review" : undefined}
          onClick={handleHelpful}
        >
          <ThumbsUp size={16} aria-hidden="true" />
          Helpful{review.helpful > 0 ? ` (${review.helpful})` : ""}
        </button>
      </footer>
    </li>
  );
}

export default ReviewCard;
