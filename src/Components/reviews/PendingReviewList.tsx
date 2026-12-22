import { Button } from "../Ui/Button";
import type { PendingReview } from "../../services/reviewService";
import "./pendingReviewList.css";

interface Props {
  items: PendingReview[];
  onReview: (item: PendingReview) => void;
}

function PendingReviewList({ items, onReview }: Props) {
  return (
    <ul className="pending-reviews">
      {items.map((item) => (
        <li className="pending-reviews__row" key={item.purchaseId}>
          <span>
            <strong>{item.productName}</strong>
            <span className="pending-reviews__meta">
              {[item.variantLabel, `Order ${item.orderId}`].filter(Boolean).join(", ")}
            </span>
          </span>
          <Button size="sm" onClick={() => onReview(item)}>
            Review
          </Button>
        </li>
      ))}
    </ul>
  );
}

export default PendingReviewList;
