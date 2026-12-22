import { Link } from "react-router-dom";
import type { getMyReviews } from "../../services/reviewService";
import "./myReviewList.css";

function MyReviewList({ items }: { items: ReturnType<typeof getMyReviews> }) {
  return (
    <ul className="my-reviews">
      {items.map(({ review, productName, points }) => (
        <li className="my-reviews__card" key={review.id}>
          <Link to={`/product/${review.productId}`}>{productName}</Link>
          <span aria-label={`${review.rating} out of 5 stars`}>
            {"★".repeat(review.rating) + "☆".repeat(5 - review.rating)}
          </span>
          <strong>{review.title}</strong>
          <p>{review.body}</p>
          <small>
            {review.helpful} found this helpful. {points} points earned.
          </small>
        </li>
      ))}
    </ul>
  );
}

export default MyReviewList;
