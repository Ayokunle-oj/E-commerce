export type StarRating = 1 | 2 | 3 | 4 | 5;
export type ReviewFilter = "all" | "photos" | "1" | "2" | "3" | "4" | "5";

export interface Review {
  id: string;
  productId: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  createdAt: string;
  rating: StarRating;
  title: string;
  body: string;
  images: string[];
  verifiedPurchase: boolean;
  purchaseId?: string;
  variantLabel?: string;
  helpful: number;
}

export interface ReviewSummary {
  average: number;
  total: number;
  withPhotos: number;
  distribution: Record<StarRating, number>;
}

export interface EligiblePurchase {
  purchaseId: string;
  orderId: string;
  variantLabel?: string;
  deliveredOn?: string;
}

export interface ReviewInput {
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

export interface ReviewQuery {
  productId: string;
  filter: ReviewFilter;
  page: number;
  pageSize: number;
  userId?: string;
}

export interface ReviewPage {
  reviews: Review[];
  total: number;
  hasMore: boolean;
  markedHelpful: string[];
}

export type ReviewEligibility =
  | { status: "eligible"; purchases: EligiblePurchase[] }
  | { status: "not-purchased" }
  | { status: "not-delivered" }
  | { status: "already-reviewed" };

export interface ReviewFieldErrors {
  rating?: string;
  title?: string;
  body?: string;
  images?: string;
  form?: string;
}
