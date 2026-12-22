import { useEffect, useRef, useState, type FormEvent } from "react";
import { ImagePlus, X } from "lucide-react";
import FormField from "../../../Ui/FormField";
import { Button } from "../../../Ui/Button";
import StarInput from "./StarInput";
import { sanitizeImage, UploadError } from "../../../../data/imageUpload";
import { ReviewError, reviewService } from "../../../../services/reviewService";
import {
  REVIEW_RULES,
  hasErrors,
  validateReview,
} from "../../../../services/reviewValidation";
import type {
  EligiblePurchase,
  Review,
  ReviewFieldErrors,
} from "../../../../types/review";

interface ReviewFormProps {
  productId: string;
  productName: string;
  purchases: EligiblePurchase[]; // the purchases that can still be reviewed. Never empty.
  userId: string;
  authorName: string;
  authorAvatar?: string;
  onDone: (review: Review) => void;
  onCancel: () => void;
}

interface Photo {
  id: number;
  url: string; // a blob: address of the picked file, only valid in this browser tab
}

// The form only mounts while its dialog is open, so it always starts empty.
function ReviewForm({
  productId,
  productName,
  purchases,
  userId,
  authorName,
  authorAvatar,
  onDone,
  onCancel,
}: ReviewFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const photosRef = useRef<Photo[]>([]);
  const nextPhotoId = useRef(1);
  const submitted = useRef(false);
  const submittingRef = useRef(false);
  const checkingRef = useRef(false);
  const mounted = useRef(true);

  const [purchaseId, setPurchaseId] = useState(purchases[0].purchaseId);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [errors, setErrors] = useState<ReviewFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(false);

  // Photos that were picked but never sent are released when the form closes
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (submitted.current) return;
      photosRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, []);

  function setPhotoList(next: Photo[]) {
    photosRef.current = next;
    setPhotos(next);
  }

  async function addFiles(files: File[]) {
    if (files.length === 0 || checkingRef.current) return;
    checkingRef.current = true;
    setChecking(true);
    let problem: string | undefined;
    for (const file of files) {
      if (!(REVIEW_RULES.imageTypes as readonly string[]).includes(file.type)) {
        problem = `${file.name} is not a supported picture. Use JPG, PNG, WebP or GIF.`;
        continue;
      }
      if (file.size > REVIEW_RULES.maxImageBytes) {
        problem = `${file.name} is bigger than 5 MB.`;
        continue;
      }
      if (photosRef.current.length >= REVIEW_RULES.maxImages) {
        problem = `You can add up to ${REVIEW_RULES.maxImages} photos.`;
        break;
      }
      try {
        const clean = await sanitizeImage(file);
        if (!mounted.current) return; // the form closed while we were checking
        setPhotoList([
          ...photosRef.current,
          { id: nextPhotoId.current++, url: URL.createObjectURL(clean) },
        ]);
      } catch (error) {
        problem =
          error instanceof UploadError
            ? `${file.name}: ${error.message}`
            : `${file.name} could not be read.`;
      }
    }
    checkingRef.current = false;
    setChecking(false);
    setErrors((prev) => ({ ...prev, images: problem }));
  }

  function removePhoto(id: number) {
    const gone = photosRef.current.find((p) => p.id === id);
    if (gone) URL.revokeObjectURL(gone.url);
    setPhotoList(photosRef.current.filter((p) => p.id !== id));
    setErrors((prev) => ({ ...prev, images: undefined }));
  }

  function focusFirstProblem() {
    requestAnimationFrame(() => {
      formRef.current
        ?.querySelector<HTMLElement>(
          'input[aria-invalid="true"], textarea[aria-invalid="true"], [role="radiogroup"][aria-invalid="true"] input',
        )
        ?.focus();
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // ignore a second press, or one while a photo is still being checked
    if (submittingRef.current || checkingRef.current) return;

    const draft = { rating, title, body, images: photos.map((p) => p.url) };
    const found = validateReview(draft);
    setErrors(found);
    if (hasErrors(found)) {
      focusFirstProblem();
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const review = await reviewService.submitReview({
        productId,
        userId,
        authorName,
        authorAvatar,
        purchaseId,
        ...draft,
      });
      submitted.current = true; // the photos now belong to the saved review
      onDone(review);
    } catch (error) {
      if (error instanceof ReviewError) {
        setErrors({
          ...error.fields,
          form: error.fields.form ?? error.message,
        });
        focusFirstProblem();
      } else {
        setErrors({ form: "Something went wrong. Please try again." });
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  const bodyLength = Array.from(body).length;
  const chosen =
    purchases.find((p) => p.purchaseId === purchaseId) ?? purchases[0];

  return (
    <form
      className="review-form"
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
    >
      <p className="review-form__product">
        Reviewing <strong>{productName}</strong>
      </p>

      {purchases.length > 1 ? (
        <FormField label="Which purchase?" required>
          {(control) => (
            <select
              {...control}
              value={purchaseId}
              onChange={(e) => setPurchaseId(e.target.value)}
              disabled={submitting}
            >
              {purchases.map((p) => (
                <option key={p.purchaseId} value={p.purchaseId}>
                  Order {p.orderId}
                  {p.variantLabel ? `, ${p.variantLabel}` : ""}
                </option>
              ))}
            </select>
          )}
        </FormField>
      ) : (
        <p className="review-form__purchase">
          Verified purchase: order {chosen.orderId}
          {chosen.variantLabel ? `, ${chosen.variantLabel}` : ""}
        </p>
      )}

      <div className="review-form__rating">
        <p className="review-form__label" id="review-rating-label">
          Your rating <span aria-hidden="true">*</span>
        </p>
        <StarInput
          value={rating}
          invalid={Boolean(errors.rating)}
          describedBy={errors.rating ? "review-rating-error" : undefined}
          onChange={(v) => {
            setRating(v);
            setErrors((prev) => ({ ...prev, rating: undefined }));
          }}
        />
        {errors.rating && (
          <p
            className="review-form__error"
            id="review-rating-error"
            role="alert"
          >
            {errors.rating}
          </p>
        )}
      </div>

      <FormField label="Review title" required error={errors.title}>
        {(control) => (
          <input
            {...control}
            type="text"
            name="title"
            value={title}
            maxLength={REVIEW_RULES.titleMax}
            placeholder="Sum it up in a few words"
            disabled={submitting}
            onChange={(e) => setTitle(e.target.value)}
          />
        )}
      </FormField>

      <FormField
        label="Your review"
        required
        error={errors.body}
        hint={`${bodyLength}/${REVIEW_RULES.bodyMax} characters (at least ${REVIEW_RULES.bodyMin})`}
      >
        {(control) => (
          <textarea
            {...control}
            name="body"
            rows={5}
            value={body}
            maxLength={REVIEW_RULES.bodyMax}
            placeholder="What did you like or dislike? How did you use it?"
            disabled={submitting}
            onChange={(e) => setBody(e.target.value)}
          />
        )}
      </FormField>

      <div className="review-form__photos">
        <p className="review-form__label">
          Photos{" "}
          <span className="review-form__optional">
            (optional, up to {REVIEW_RULES.maxImages})
          </span>
        </p>
        <ul className="review-form__previews">
          {photos.map((photo, i) => (
            <li className="review-form__preview" key={photo.id}>
              <img src={photo.url} alt={`Your photo ${i + 1}`} />
              <button
                type="button"
                className="review-form__remove"
                aria-label={`Remove photo ${i + 1}`}
                disabled={submitting}
                onClick={() => removePhoto(photo.id)}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </li>
          ))}
          {photos.length < REVIEW_RULES.maxImages && (
            <li>
              <label className="review-form__add">
                <ImagePlus size={20} aria-hidden="true" />
                <span>Add photo</span>
                <input
                  className="review-form__file"
                  type="file"
                  accept={REVIEW_RULES.imageTypes.join(",")}
                  multiple
                  disabled={submitting || checking}
                  onChange={(e) => {
                    void addFiles(Array.from(e.target.files ?? []));
                    e.target.value = ""; // lets the same file be picked again
                  }}
                />
              </label>
            </li>
          )}
        </ul>
        {errors.images && (
          <p className="review-form__error" role="alert">
            {errors.images}
          </p>
        )}
      </div>

      {errors.form && (
        <p className="review-form__error review-form__error--box" role="alert">
          {errors.form}
        </p>
      )}

      <div className="review-form__actions">
        <Button variant="secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" loading={submitting || checking}>
          Submit review
        </Button>
      </div>
    </form>
  );
}

export default ReviewForm;
