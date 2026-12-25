import { useEffect, useState } from "react";
import { PenLine } from "lucide-react";
import { Link } from "react-router-dom";
import type { Product } from "../../../../types/product";
import type {
  Review,
  ReviewEligibility,
  ReviewFilter,
} from "../../../../types/review";
import { reviewService } from "../../../../services/reviewService";
import { useReviewSummary } from "../../../../services/useReviewSummary";
import { useAuth } from "../../../../auth/authContext";
import { displayName } from "../../../../utils/displayName";
import { useAccount } from "../../../../Pages/profile/AccountContext";
import ModalDialog from "../../../Ui/ModalDialog";
import { Button } from "../../../Ui/Button";
import SectionCard from "../SectionCard";
import ImageLightbox from "../ImageLightbox";
import ReviewSummaryCard from "./ReviewSummaryCard";
import ReviewFilters from "./ReviewFilters";
import ReviewCard from "./ReviewCard";
import ReviewForm from "./ReviewForm";
import "./reviews.css";

const PAGE_SIZE = 5;
const PREVIEW_SIZE = 3;

interface ListResult {
  key: string; // which request this answers (filter + review count), so stale answers are ignored
  reviews: Review[];
  total: number;
  hasMore: boolean;
  page: number;
  marked: string[];
  failed: boolean;
}

const ELIGIBILITY_NOTE: Record<
  Exclude<ReviewEligibility["status"], "eligible">,
  string
> = {
  "not-purchased": "Only customers who bought this product can write a review.",
  "not-delivered": "You can write a review once your order has been delivered.",
  "already-reviewed":
    "You have already reviewed your purchase of this product. Thank you!",
};

interface ReviewsSectionProps {
  product: Product;
  /** On the product page: 3 reviews in a sideways row and a link to the rest. */
  preview?: boolean;
}

function ReviewsSection({ product, preview = false }: ReviewsSectionProps) {
  const pageSize = preview ? PREVIEW_SIZE : PAGE_SIZE;
  const summary = useReviewSummary(product.id);
  const { profile } = useAccount();
  const userId = useAuth().user?.id ?? "guest";

  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState<ListResult | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [message, setMessage] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);
  const [eligibility, setEligibility] = useState<ReviewEligibility | null>(
    null,
  );
  const [formOpen, setFormOpen] = useState(false);
  const [photo, setPhoto] = useState<{
    images: string[];
    index: number;
  } | null>(null);

  const key = `${product.id}|${filter}|${summary.total}|${reloadCount}`;
  const loading = result?.key !== key;

  // First page for the current filter. Runs again when the filter changes or a review is added.
  useEffect(() => {
    let cancelled = false;
    reviewService
      .listReviews({
        productId: product.id,
        filter,
        page: 1,
        pageSize,
        userId,
      })
      .then((page) => {
        if (cancelled) return;
        setResult({
          key,
          reviews: page.reviews,
          total: page.total,
          hasMore: page.hasMore,
          page: 1,
          marked: page.markedHelpful,
          failed: false,
        });
      })
      .catch(() => {
        if (cancelled) return;
        setResult({
          key,
          reviews: [],
          total: 0,
          hasMore: false,
          page: 1,
          marked: [],
          failed: true,
        });
      });
    return () => {
      cancelled = true;
    };
  }, [key, product.id, filter, userId, pageSize]);

  // Can this person write a review? Asked again when a review is added.
  useEffect(() => {
    let cancelled = false;
    reviewService
      .getEligibility(product.id, userId)
      .then((e) => {
        if (!cancelled) setEligibility(e);
      })
      .catch(() => {
        if (!cancelled) setEligibility(null);
      });
    return () => {
      cancelled = true;
    };
  }, [product.id, userId, summary.total]);

  async function loadMore() {
    if (!result || loadingMore || !result.hasMore) return;
    setLoadingMore(true);
    setMessage(null);
    try {
      const page = await reviewService.listReviews({
        productId: product.id,
        filter,
        page: result.page + 1,
        pageSize,
        userId,
      });
      setResult((prev) => {
        if (!prev || prev.key !== key) return prev;
        const seen = new Set(prev.reviews.map((r) => r.id));
        return {
          ...prev,
          reviews: [
            ...prev.reviews,
            ...page.reviews.filter((r) => !seen.has(r.id)),
          ],
          hasMore: page.hasMore,
          page: result.page + 1,
          marked: [...new Set([...prev.marked, ...page.markedHelpful])],
        };
      });
    } catch {
      setMessage({
        kind: "error",
        text: "Could not load more reviews. Please try again.",
      });
    } finally {
      setLoadingMore(false);
    }
  }

  async function toggleHelpful(review: Review) {
    try {
      const outcome = await reviewService.toggleHelpful(
        product.id,
        review.id,
        userId,
      );
      setResult((prev) =>
        prev
          ? {
              ...prev,
              reviews: prev.reviews.map((r) =>
                r.id === review.id ? { ...r, helpful: outcome.helpful } : r,
              ),
              marked: outcome.marked
                ? [...new Set([...prev.marked, review.id])]
                : prev.marked.filter((id) => id !== review.id),
            }
          : prev,
      );
    } catch {
      setMessage({
        kind: "error",
        text: "Could not save that. Please try again.",
      });
    }
  }

  function handleSubmitted() {
    setFormOpen(false);
    setFilter("all");
    setMessage({
      kind: "success",
      text:
        reviewService.mode === "demo"
          ? "Thank you! Your review has been added. (Demo mode: saved in this browser only; photos are lost on refresh.)"
          : "Thank you! Your review has been added.",
    });
  }

  const canWrite = eligibility?.status === "eligible";
  const note =
    eligibility && eligibility.status !== "eligible"
      ? ELIGIBILITY_NOTE[eligibility.status]
      : "";
  const shown = result && !loading ? result : null;

  return (
    <SectionCard id="reviews" title="Customer reviews">
      <div className="reviews__top">
        {summary.total > 0 ? (
          <ReviewSummaryCard summary={summary} />
        ) : (
          <p className="reviews__empty">
            No reviews yet. Be the first to share what you think.
          </p>
        )}

        <div className="reviews__write">
          <p className="reviews__write-title">Bought this product?</p>
          <p className="reviews__write-text">
            Tell other shoppers what you think.
          </p>
          <Button
            icon={<PenLine size={18} aria-hidden="true" />}
            disabled={!canWrite}
            onClick={() => {
              setMessage(null);
              setFormOpen(true);
            }}
          >
            Write a review
          </Button>
          {note && <p className="reviews__note">{note}</p>}
        </div>
      </div>

      {message && (
        <p
          className={`reviews__message reviews__message--${message.kind}`}
          role={message.kind === "error" ? "alert" : "status"}
        >
          {message.text}
        </p>
      )}

      {summary.total > 0 && (
        <>
          {!preview && (
            <ReviewFilters summary={summary} value={filter} onChange={setFilter} />
          )}

          <div className="reviews__list-wrap" aria-busy={loading}>
            {loading && (
              <ul className="reviews__skeleton" aria-label="Loading reviews">
                {[0, 1, 2].map((i) => (
                  <li className="reviews__skeleton-card" key={i} />
                ))}
              </ul>
            )}

            {shown?.failed && (
              <div className="reviews__error" role="alert">
                <p>Reviews could not be loaded.</p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setReloadCount((n) => n + 1)}
                >
                  Try again
                </Button>
              </div>
            )}

            {shown && !shown.failed && shown.reviews.length === 0 && (
              <div className="reviews__none">
                <p>No reviews match this filter.</p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setFilter("all")}
                >
                  Show all reviews
                </Button>
              </div>
            )}

            {shown && shown.reviews.length > 0 && (
              <>
                <ul
                  className={`reviews__list${preview ? " reviews__list--row" : ""}`}
                  tabIndex={preview ? 0 : undefined}
                >
                  {shown.reviews.map((review) => (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      marked={shown.marked.includes(review.id)}
                      isOwn={review.authorId === userId}
                      onToggleHelpful={toggleHelpful}
                      onOpenPhoto={(r, index) =>
                        setPhoto({ images: r.images, index })
                      }
                    />
                  ))}
                </ul>
                {preview ? (
                  <Link className="reviews__all" to={`/product/${product.id}/reviews`}>
                    See all {summary.total} reviews
                  </Link>
                ) : (
                  <div className="reviews__more">
                    <p className="reviews__count" aria-live="polite">
                      Showing {shown.reviews.length} of {shown.total}
                    </p>
                    {shown.hasMore && (
                      <Button
                        variant="secondary"
                        loading={loadingMore}
                        onClick={loadMore}
                      >
                        Load more reviews
                      </Button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}

      <ModalDialog
        open={formOpen && eligibility?.status === "eligible"}
        onClose={() => setFormOpen(false)}
        title="Write a review"
        fullOnMobile
      >
        {eligibility?.status === "eligible" && (
          <ReviewForm
            productId={product.id}
            productName={product.name}
            purchases={eligibility.purchases}
            userId={userId}
            authorName={displayName(profile.fullName)}
            authorAvatar={profile.avatarUrl ?? undefined}
            onDone={handleSubmitted}
            onCancel={() => setFormOpen(false)}
          />
        )}
      </ModalDialog>

      <ImageLightbox
        open={photo !== null}
        images={photo?.images ?? []}
        index={photo?.index ?? 0}
        name="Customer photo"
        onIndexChange={(index) => setPhoto((p) => (p ? { ...p, index } : p))}
        onClose={() => setPhoto(null)}
      />
    </SectionCard>
  );
}

export default ReviewsSection;
