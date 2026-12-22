import { useState } from "react";
import ModalDialog from "../Ui/ModalDialog";
import { Button } from "../Ui/Button";
import PendingReviewList from "./PendingReviewList";
import WriteReviewModal from "./WriteReviewModal";
import { getPendingReviews, type PendingReview } from "../../services/reviewService";

interface Props {
  orderId: string;
  userId: string;
  onClose: () => void;
}

/** Asked right after the customer confirms a delivery. */
function ReviewPrompt({ orderId, userId, onClose }: Props) {
  const [writing, setWriting] = useState<PendingReview | null>(null);
  const items = getPendingReviews(userId).filter((i) => i.orderId === orderId);

  if (items.length === 0) return null;
  return (
    <>
      <ModalDialog open={writing === null} onClose={onClose} title="Want to review your order?">
        <PendingReviewList items={items} onReview={setWriting} />
        <Button variant="ghost" fullWidth onClick={onClose}>
          Not now
        </Button>
      </ModalDialog>
      <WriteReviewModal
        item={writing}
        userId={userId}
        onDone={() => setWriting(null)}
        onClose={() => setWriting(null)}
      />
    </>
  );
}

export default ReviewPrompt;
