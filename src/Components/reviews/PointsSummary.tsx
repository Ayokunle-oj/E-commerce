import { REVIEW_POINTS } from "../../data/reviewPoints";
import "./pointsSummary.css";

function PointsSummary({ points }: { points: number }) {
  return (
    <section className="points-summary" aria-label="Review points">
      <p className="points-summary__total">{points.toLocaleString()} points</p>
      <p>
        Earn {REVIEW_POINTS.review} for each review, and {REVIEW_POINTS.helpedSale} more when a
        shopper marks it helpful and then buys that product.
      </p>
    </section>
  );
}

export default PointsSummary;
