import ModalDialog from "../Ui/ModalDialog";
import ReviewForm from "../products/productPage/reviews/ReviewForm";
import { useAccount } from "../../Pages/profile/AccountContext";
import { displayName } from "../../utils/displayName";
import type { PendingReview } from "../../services/reviewService";
import "../products/productPage/reviews/reviews.css";

interface Props {
  item: PendingReview | null;
  userId: string;
  onDone: () => void;
  onClose: () => void;
}

function WriteReviewModal({ item, userId, onDone, onClose }: Props) {
  const { profile } = useAccount();
  return (
    <ModalDialog open={item !== null} onClose={onClose} title="Write a review" fullOnMobile>
      {item && (
        <ReviewForm
          key={item.purchaseId}
          productId={item.productId}
          productName={item.productName}
          purchases={[item]}
          userId={userId}
          authorName={displayName(profile.fullName)}
          authorAvatar={profile.avatarUrl ?? undefined}
          onDone={onDone}
          onCancel={onClose}
        />
      )}
    </ModalDialog>
  );
}

export default WriteReviewModal;
