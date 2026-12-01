import { demoOrders } from "../data/demoOrders";
import { products } from "../Components/products/products";
import type {
  EligiblePurchase,
  Review,
  ReviewEligibility,
  ReviewFieldErrors,
  ReviewFilter,
  ReviewSummary,
  StarRating,
} from "../types/review";
import { REVIEW_RULES, validateReview } from "./reviewValidation";

interface ListReviewsOptions {
  productId: string;
  filter: ReviewFilter;
  page: number;
  pageSize: number;
  userId: string;
}

interface SubmitReviewInput {
  productId: string;
  userId: string;
  authorName: string;
  authorAvatar?: string;
  purchaseId: string;
  rating: number;
  title: string;
  body: string;
  images: string[];
}

interface ReviewPage {
  reviews: Review[];
  total: number;
  hasMore: boolean;
  markedHelpful: string[];
}

interface HelpfulResult {
  helpful: number;
  marked: boolean;
}

export class ReviewError extends Error {
  fields: ReviewFieldErrors;

  constructor(message: string, fields: ReviewFieldErrors = {}) {
    super(message);
    this.name = "ReviewError";
    this.fields = fields;
  }
}

const reviews: Review[] = [];
const helpfulMarks = new Set<string>();
const listeners = new Map<string, Set<() => void>>();
const summaryCache = new Map<string, ReviewSummary>();
let nextReviewId = 1;

function markKey(userId: string, reviewId: string): string {
  return `${userId}:${reviewId}`;
}

function notify(productId: string, summaryChanged = false) {
  if (summaryChanged) summaryCache.delete(productId);
  listeners.get(productId)?.forEach((listener) => listener());
}

function purchaseView(purchase: (typeof demoOrders)[number]): EligiblePurchase {
  return {
    purchaseId: purchase.purchaseId,
    orderId: purchase.orderId,
    ...(purchase.variantLabel ? { variantLabel: purchase.variantLabel } : {}),
  };
}

function getSummary(productId: string): ReviewSummary {
  const cached = summaryCache.get(productId);
  if (cached) return cached;

  const productReviews = reviews.filter((review) => review.productId === productId);
  const distribution: Record<StarRating, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let ratingTotal = 0;
  for (const review of productReviews) {
    distribution[review.rating] += 1;
    ratingTotal += review.rating;
  }
  const catalogProduct = products.find((product) => product.id === productId);

  const summary: ReviewSummary = {
    average:
      productReviews.length > 0
        ? ratingTotal / productReviews.length
        : (catalogProduct?.rating ?? 0),
    total: productReviews.length || (catalogProduct?.reviewCount ?? 0),
    withPhotos: productReviews.filter((review) => review.images.length > 0).length,
    distribution,
  };
  summaryCache.set(productId, summary);
  return summary;
}

export const reviewService = {
  mode: "demo" as const,

  subscribe(productId: string, listener: () => void): () => void {
    const productListeners = listeners.get(productId) ?? new Set<() => void>();
    productListeners.add(listener);
    listeners.set(productId, productListeners);
    return () => {
      productListeners.delete(listener);
      if (productListeners.size === 0) listeners.delete(productId);
    };
  },

  getSummary,

  async listReviews({
    productId,
    filter,
    page,
    pageSize,
    userId,
  }: ListReviewsOptions): Promise<ReviewPage> {
    let matching = reviews
      .filter((review) => review.productId === productId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (filter === "photos") {
      matching = matching.filter((review) => review.images.length > 0);
    } else if (filter !== "all") {
      const rating = Number(filter);
      matching = matching.filter((review) => review.rating === rating);
    }

    const start = Math.max(0, page - 1) * pageSize;
    const visible = matching.slice(start, start + pageSize);
    return {
      reviews: visible,
      total: matching.length,
      hasMore: start + visible.length < matching.length,
      markedHelpful: visible
        .filter((review) => helpfulMarks.has(markKey(userId, review.id)))
        .map((review) => review.id),
    };
  },

  async getEligibility(productId: string, userId: string): Promise<ReviewEligibility> {
    const purchases = demoOrders.filter(
      (purchase) => purchase.productId === productId && purchase.userId === userId,
    );
    if (purchases.length === 0) return { status: "not-purchased" };

    const delivered = purchases.filter((purchase) => purchase.status === "delivered");
    if (delivered.length === 0) return { status: "not-delivered" };
    if (
      reviews.some(
        (review) => review.productId === productId && review.authorId === userId,
      )
    ) {
      return { status: "already-reviewed" };
    }
    return { status: "eligible", purchases: delivered.map(purchaseView) };
  },

  async toggleHelpful(
    productId: string,
    reviewId: string,
    userId: string,
  ): Promise<HelpfulResult> {
    const review = reviews.find(
      (candidate) => candidate.productId === productId && candidate.id === reviewId,
    );
    if (!review) throw new ReviewError("This review is no longer available.");
    if (review.authorId === userId) {
      throw new ReviewError("You cannot mark your own review as helpful.");
    }

    const key = markKey(userId, reviewId);
    const marked = !helpfulMarks.has(key);
    if (marked) {
      helpfulMarks.add(key);
      review.helpful += 1;
    } else {
      helpfulMarks.delete(key);
      review.helpful = Math.max(0, review.helpful - 1);
    }
    notify(productId);
    return { helpful: review.helpful, marked };
  },

  async submitReview(input: SubmitReviewInput): Promise<Review> {
    const errors = validateReview(input);
    if (input.images.length > REVIEW_RULES.maxImages) {
      errors.images = `You can add up to ${REVIEW_RULES.maxImages} photos.`;
    }
    if (Object.values(errors).some(Boolean)) {
      throw new ReviewError("Please check the review details.", errors);
    }
    if (!isStarRating(input.rating)) {
      throw new ReviewError("Choose a rating from 1 to 5 stars.", {
        rating: "Choose a rating from 1 to 5 stars.",
      });
    }

    const purchase = demoOrders.find(
      (item) =>
        item.productId === input.productId &&
        item.userId === input.userId &&
        item.purchaseId === input.purchaseId &&
        item.status === "delivered",
    );
    if (!purchase) {
      throw new ReviewError("A delivered purchase is required to review this product.", {
        form: "A delivered purchase is required to review this product.",
      });
    }
    if (
      reviews.some(
        (review) =>
          review.productId === input.productId &&
          review.authorId === input.userId,
      )
    ) {
      throw new ReviewError("You have already reviewed this product.", {
        form: "You have already reviewed this product.",
      });
    }

    const review: Review = {
      id: `review-${nextReviewId++}`,
      productId: input.productId,
      authorId: input.userId,
      authorName: input.authorName,
      ...(input.authorAvatar ? { authorAvatar: input.authorAvatar } : {}),
      createdAt: new Date().toISOString(),
      rating: input.rating,
      title: input.title.trim(),
      body: input.body.trim(),
      images: [...input.images],
      verifiedPurchase: true,
      ...(purchase.variantLabel ? { variantLabel: purchase.variantLabel } : {}),
      helpful: 0,
    };
    reviews.push(review);
    notify(input.productId, true);
    return review;
  },
};

function isStarRating(value: number): value is StarRating {
  return Number.isInteger(value) && value >= 1 && value <= 5;
}
