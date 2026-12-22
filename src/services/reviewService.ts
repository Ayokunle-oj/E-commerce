// The ONLY place the product page talks to for reviews.
//
// This file holds an in-memory DEMO implementation: reviews are generated from sample data,
// and anything submitted lives in this browser tab until it is refreshed. Nothing is sent
// to a server.
//
// TO CONNECT THE BACKEND: keep the `ReviewService` interface, write a version whose methods
// call your API (the server must re-check eligibility, duplicates and the rules in
// reviewValidation.ts), and export it as `reviewService` below. No screen changes.
import { products } from "../Components/products/products";
import { getVariationConfig } from "../data/productVariations";
import { DEMO_PURCHASES } from "../data/demoOrders";
import { generateReviews } from "../data/demoReviews";
import { REVIEW_POINTS } from "../data/reviewPoints";
import { addAward, saveStore, store } from "./reviewStore";
import type { TrackedOrder } from "../types/delivery";
import { variantOptions } from "../data/variantUtils";
import type {
  EligiblePurchase,
  Review,
  ReviewEligibility,
  ReviewFilter,
  ReviewInput,
  ReviewPage,
  ReviewQuery,
  ReviewSummary,
  StarRating,
} from "../types/review";
import {
  cleanReviewText,
  hasErrors,
  REVIEW_RULES,
  validateReview,
} from "./reviewValidation";
import type { ReviewFieldErrors } from "../types/review";

export class ReviewError extends Error {
  readonly fields: ReviewFieldErrors;
  constructor(message: string, fields: ReviewFieldErrors = {}) {
    super(message);
    this.name = "ReviewError";
    this.fields = fields;
  }
}

export interface ReviewService {
  /** "demo": reviews are samples and stay in this tab. A real service says "live". */
  readonly mode: "demo" | "live";
  /** Rating numbers of a product. Cheap and synchronous, so headers can show them at once. */
  getSummary(productId: string): ReviewSummary;
  /** Tells the screen to read the summary again after a review is added. */
  subscribe(productId: string, listener: () => void): () => void;
  listReviews(query: ReviewQuery): Promise<ReviewPage>;
  getEligibility(productId: string, userId: string): Promise<ReviewEligibility>;
  submitReview(input: ReviewInput): Promise<Review>;
  toggleHelpful(
    productId: string,
    reviewId: string,
    userId: string,
  ): Promise<{ helpful: number; marked: boolean }>;
}

// ───────────────────────── demo implementation ─────────────────────────

const EMPTY_SUMMARY: ReviewSummary = {
  average: 0,
  total: 0,
  distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  withPhotos: 0,
};

function summarize(reviews: Review[]): ReviewSummary {
  if (reviews.length === 0) return EMPTY_SUMMARY;
  const distribution: Record<StarRating, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };
  let sum = 0;
  let withPhotos = 0;
  for (const r of reviews) {
    distribution[r.rating] += 1;
    sum += r.rating;
    if (r.images.length > 0) withPhotos += 1;
  }
  return {
    average: sum / reviews.length,
    total: reviews.length,
    distribution,
    withPhotos,
  };
}

interface Bucket {
  reviews: Review[]; // newest first
  summary: ReviewSummary;
}

const buckets = new Map<string, Bucket>();
const helpfulBy = new Map<string, Set<string>>( // review id -> user ids
  Object.entries(store.helpful).map(([id, users]) => [id, new Set(users)]),
);
const listeners = new Map<string, Set<() => void>>();
const emit = (productId: string) =>
  listeners.get(productId)?.forEach((listener) => listener());

// Pretend the network takes a moment, so loading states are exercised
const wait = (ms = 350) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

function bucketFor(productId: string): Bucket {
  const hit = buckets.get(productId);
  if (hit) return hit;
  const product = products.find((p) => p.id === productId);
  const reviews = product
    ? [
        ...store.reviews.filter((r) => r.productId === productId),
        ...generateReviews(product, getVariationConfig(product.id)),
      ].map((r) => ({
        ...r,
        helpful: r.helpful + (helpfulBy.get(r.id)?.size ?? 0),
      }))
    : [];
  const bucket: Bucket = { reviews, summary: summarize(reviews) };
  buckets.set(productId, bucket);
  return bucket;
}

function matches(review: Review, filter: ReviewFilter): boolean {
  if (filter === "all") return true;
  if (filter === "photos") return review.images.length > 0;
  return review.rating === Number(filter);
}

function purchaseLabel(
  productId: string,
  variantId?: string,
): string | undefined {
  if (!variantId) return undefined;
  const product = products.find((p) => p.id === productId);
  const config = product ? getVariationConfig(product.id) : undefined;
  const variant = config?.variants.find((v) => v.id === variantId);
  return config && variant
    ? variantOptions(config.variations, variant)
        .map((o) => `${o.label} ${o.value}`)
        .join(", ")
    : undefined;
}

/** Order lines of this person for this product that arrived and have no review yet. */
function reviewablePurchases(productId: string, userId: string) {
  const mine = allPurchases().filter(
    (p) => p.userId === userId && p.productId === productId,
  );
  const delivered = mine.filter((p) => p.status === "delivered");
  const used = new Set(
    bucketFor(productId)
      .reviews.filter((r) => r.authorId === userId && r.purchaseId)
      .map((r) => r.purchaseId),
  );
  return { mine, delivered, open: delivered.filter((p) => !used.has(p.id)) };
}

const demoReviewService: ReviewService = {
  mode: "demo",

  getSummary: (productId) => bucketFor(productId).summary,

  subscribe(productId, listener) {
    const productListeners = listeners.get(productId) ?? new Set<() => void>();
    productListeners.add(listener);
    listeners.set(productId, productListeners);
    return () => {
      productListeners.delete(listener);
      if (productListeners.size === 0) listeners.delete(productId);
    };
  },

  async listReviews({ productId, filter, page, pageSize, userId }) {
    await wait();
    const all = bucketFor(productId).reviews.filter((r) => matches(r, filter));
    const size = Math.max(1, Math.floor(pageSize));
    const start = (Math.max(1, Math.floor(page)) - 1) * size;
    const slice = all.slice(start, start + size);
    return {
      reviews: slice.map((r) => ({ ...r })),
      total: all.length,
      hasMore: start + size < all.length,
      markedHelpful: userId
        ? slice.filter((r) => helpfulBy.get(r.id)?.has(userId)).map((r) => r.id)
        : [],
    };
  },

  async getEligibility(productId, userId) {
    await wait(150);
    const { mine, delivered, open } = reviewablePurchases(productId, userId);
    if (mine.length === 0) return { status: "not-purchased" };
    if (delivered.length === 0) return { status: "not-delivered" };
    if (open.length === 0) return { status: "already-reviewed" };
    const purchases: EligiblePurchase[] = open.map((p) => ({
      purchaseId: p.id,
      orderId: p.orderId,
      variantLabel: purchaseLabel(p.productId, p.variantId),
      deliveredOn: p.deliveredOn ?? "",
    }));
    return { status: "eligible", purchases };
  },

  async submitReview(input) {
    await wait(600);
    const fields = validateReview(input);
    if (hasErrors(fields)) {
      throw new ReviewError("Please fix the highlighted fields.", fields);
    }
    // Only a delivered purchase of THIS product by THIS person that has no review yet
    const { open } = reviewablePurchases(input.productId, input.userId);
    const purchase = open.find((p) => p.id === input.purchaseId);
    if (!purchase) {
      throw new ReviewError(
        "You can only review a product you bought and received, once for each purchase.",
        {
          form: "This purchase cannot be reviewed (not found, not delivered, or already reviewed).",
        },
      );
    }
    const { title, body } = cleanReviewText(input);
    if (!isStarRating(input.rating)) {
      throw new ReviewError("Choose a rating from 1 to 5 stars.", {
        rating: "Choose a rating from 1 to 5 stars.",
      });
    }
    const review: Review = {
      id: `rev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
      productId: input.productId,
      authorId: input.userId,
      authorName: input.authorName,
      authorAvatar: input.authorAvatar,
      rating: input.rating,
      title,
      body,
      images: input.images.slice(0, REVIEW_RULES.maxImages),
      createdAt: new Date().toISOString(),
      verifiedPurchase: true,
      purchaseId: purchase.id,
      variantLabel: purchaseLabel(purchase.productId, purchase.variantId),
      helpful: 0,
    };
    const bucket = bucketFor(input.productId);
    const reviews = [review, ...bucket.reviews];
    buckets.set(input.productId, { reviews, summary: summarize(reviews) });
    store.reviews.unshift({ ...review });
    addAward({
      id: `review:${purchase.id}`,
      userId: input.userId,
      reviewId: review.id,
      kind: "review",
      points: REVIEW_POINTS.review,
    });
    saveStore();
    emit(input.productId);
    return { ...review };
  },

  async toggleHelpful(productId, reviewId, userId) {
    await wait(120);
    const bucket = bucketFor(productId);
    const review = bucket.reviews.find((r) => r.id === reviewId);
    if (!review) throw new ReviewError("That review no longer exists.");
    if (review.authorId === userId) {
      throw new ReviewError("You cannot mark your own review as helpful.");
    }
    const set = helpfulBy.get(reviewId) ?? new Set<string>();
    const marked = !set.has(userId);
    if (marked) set.add(userId);
    else set.delete(userId);
    helpfulBy.set(reviewId, set);
    store.helpful[reviewId] = [...set];
    saveStore();
    review.helpful = Math.max(0, review.helpful + (marked ? 1 : -1));
    return { helpful: review.helpful, marked };
  },
};

export const reviewService: ReviewService = demoReviewService;

function isStarRating(value: number): value is StarRating {
  return Number.isInteger(value) && value >= 1 && value <= 5;
}

// ───────────── my reviews and points (the backend must own all of this) ─────────────

function allPurchases() {
  return [...DEMO_PURCHASES, ...store.purchases];
}

export interface PendingReview extends EligiblePurchase {
  productId: string;
  productName: string;
}

/** Everything this person received and has not reviewed yet. */
export function getPendingReviews(userId: string): PendingReview[] {
  return allPurchases()
    .filter((p) => p.userId === userId && p.status === "delivered")
    .filter((p) => !store.reviews.some((r) => r.purchaseId === p.id))
    .flatMap((p) => {
      const product = products.find((x) => x.id === p.productId);
      return product
        ? [{
            purchaseId: p.id,
            orderId: p.orderId,
            productId: p.productId,
            productName: product.name,
            variantLabel: purchaseLabel(p.productId, p.variantId),
            deliveredOn: p.deliveredOn,
          }]
        : [];
    });
}

export function getMyReviews(userId: string) {
  return store.reviews
    .filter((r) => r.authorId === userId)
    .map((saved) => {
      const live = bucketFor(saved.productId).reviews.find((r) => r.id === saved.id);
      return {
        review: live ?? saved,
        productName: products.find((p) => p.id === saved.productId)?.name ?? "Product",
        points: store.awards
          .filter((a) => a.userId === userId && a.reviewId === saved.id)
          .reduce((sum, a) => sum + a.points, 0),
      };
    });
}

export function getPoints(userId: string): number {
  return store.awards
    .filter((a) => a.userId === userId)
    .reduce((sum, a) => sum + a.points, 0);
}

/** Call once the customer has confirmed they received an order. Safe to call twice. */
export function recordDelivery(order: TrackedOrder, userId: string) {
  order.items.forEach((item, index) => {
    const id = `${order.id}_${index}`;
    if (!item.productId || store.purchases.some((p) => p.id === id)) return;
    store.purchases.push({
      id,
      orderId: order.id,
      userId,
      productId: item.productId,
      variantId: item.variantId,
      status: "delivered",
      deliveredOn: new Date().toISOString().slice(0, 10),
    });
  });
  saveStore();
}

/** Call when an order is paid: pays authors whose review the buyer had marked helpful. */
export function creditHelpfulReviews(buyerId: string, productIds: string[]) {
  for (const productId of productIds) {
    for (const review of bucketFor(productId).reviews) {
      if (review.authorId === buyerId || !helpfulBy.get(review.id)?.has(buyerId)) continue;
      addAward({
        id: `sale:${review.id}:${buyerId}`,
        userId: review.authorId,
        reviewId: review.id,
        kind: "helpedSale",
        points: REVIEW_POINTS.helpedSale,
      });
    }
  }
  saveStore();
}
