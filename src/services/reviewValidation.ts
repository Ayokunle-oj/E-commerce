import type { ReviewFieldErrors } from "../types/review";

export const REVIEW_RULES = {
  titleMin: 3,
  titleMax: 80,
  bodyMin: 20,
  bodyMax: 1000,
  maxImages: 5,
  maxImageBytes: 5 * 1024 * 1024,
  imageTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
} as const;

interface ReviewDraft {
  rating: number;
  title: string;
  body: string;
  images: string[];
}

export function validateReview(draft: ReviewDraft): ReviewFieldErrors {
  const errors: ReviewFieldErrors = {};
  const titleLength = Array.from(draft.title.trim()).length;
  const bodyLength = Array.from(draft.body.trim()).length;

  if (!Number.isInteger(draft.rating) || draft.rating < 1 || draft.rating > 5) {
    errors.rating = "Choose a rating from 1 to 5 stars.";
  }
  if (titleLength < REVIEW_RULES.titleMin) {
    errors.title = `Use at least ${REVIEW_RULES.titleMin} characters.`;
  } else if (titleLength > REVIEW_RULES.titleMax) {
    errors.title = `Use no more than ${REVIEW_RULES.titleMax} characters.`;
  }
  if (bodyLength < REVIEW_RULES.bodyMin) {
    errors.body = `Use at least ${REVIEW_RULES.bodyMin} characters.`;
  } else if (bodyLength > REVIEW_RULES.bodyMax) {
    errors.body = `Use no more than ${REVIEW_RULES.bodyMax} characters.`;
  }
  if (draft.images.length > REVIEW_RULES.maxImages) {
    errors.images = `You can add up to ${REVIEW_RULES.maxImages} photos.`;
  }

  return errors;
}

export function hasErrors(errors: ReviewFieldErrors): boolean {
  return Object.values(errors).some(Boolean);
}

export function cleanReviewText(draft: Pick<ReviewDraft, "title" | "body">) {
  return { title: draft.title.trim(), body: draft.body.trim() };
}
