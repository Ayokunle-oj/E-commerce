import { useState } from "react";
import PageHeader from "../profile/PageHeader";
import EmptyState from "../../Components/Ui/EmptyState";
import PointsSummary from "../../Components/reviews/PointsSummary";
import PendingReviewList from "../../Components/reviews/PendingReviewList";
import MyReviewList from "../../Components/reviews/MyReviewList";
import WriteReviewModal from "../../Components/reviews/WriteReviewModal";
import { useAuth } from "../../auth/authContext";
import {
  getMyReviews,
  getPendingReviews,
  getPoints,
  type PendingReview,
} from "../../services/reviewService";
import "./myReviews.css";

/** /account/reviews */
function MyReviews() {
  const userId = useAuth().user?.id ?? "guest";
  const [writing, setWriting] = useState<PendingReview | null>(null);
  // Closing the form re-renders the page, which reads the lists again
  const pending = getPendingReviews(userId);
  const mine = getMyReviews(userId);

  return (
    <>
      <PageHeader title="Reviews" description="What you reviewed and the points you earned" />
      <div className="my-reviews-page">
        <PointsSummary points={getPoints(userId)} />
        {pending.length > 0 && (
          <section>
            <h2>Waiting for your review</h2>
            <PendingReviewList items={pending} onReview={setWriting} />
          </section>
        )}
        <section>
          <h2>Your reviews</h2>
          {mine.length > 0 ? (
            <MyReviewList items={mine} />
          ) : (
            <EmptyState title="No reviews yet">
              Items you review after delivery show up here.
            </EmptyState>
          )}
        </section>
      </div>
      <WriteReviewModal
        item={writing}
        userId={userId}
        onDone={() => setWriting(null)}
        onClose={() => setWriting(null)}
      />
    </>
  );
}

export default MyReviews;
