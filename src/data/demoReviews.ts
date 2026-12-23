import { productImage } from "./productImage";
// Builds SAMPLE reviews for the demo, so every product has a believable review list.
// The star counts are worked out from the product's own rating and review count, so the number
// on the product header and the numbers in the review summary always agree.
// Nothing here is real. Replace with reviews from the backend. Remove this file when you do.
import type { Product } from "../types/product";
import type { Review, StarRating } from "../types/review";
import type { VariationConfig } from "../types/variation";
import { variantOptions } from "./variantUtils";

// ───────── deterministic random numbers (the same product always gets the same reviews) ─────────
function hashString(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ───────── star counts ─────────
const STARS: StarRating[] = [1, 2, 3, 4, 5];

/**
 * Splits `total` reviews over 1 to 5 stars so that the average rounds to `target`
 * (one decimal). The shape is realistic: most reviews on the top stars, a thin tail below.
 */
export function buildStarCounts(
  total: number,
  target: number,
): Record<StarRating, number> {
  const counts: Record<StarRating, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  if (total <= 0 || target <= 0) return counts;
  const mean = Math.min(5, Math.max(1, target));

  // Weights w(k) = exp(beta * k). Find the beta whose average star equals the target.
  const average = (beta: number) => {
    let sum = 0;
    let weight = 0;
    for (const k of STARS) {
      const w = Math.exp(beta * (k - 5));
      sum += k * w;
      weight += w;
    }
    return sum / weight;
  };
  let lo = -8;
  let hi = 8;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (average(mid) < mean) lo = mid;
    else hi = mid;
  }
  const beta = (lo + hi) / 2;
  const weights = STARS.map((k) => Math.exp(beta * (k - 5)));
  const weightSum = weights.reduce((a, b) => a + b, 0);

  // Largest remainder rounding
  const exact = weights.map((w) => (w / weightSum) * total);
  const floors = exact.map(Math.floor);
  let left = total - floors.reduce((a, b) => a + b, 0);
  const order = exact
    .map((v, i) => ({ i, rest: v - Math.floor(v) }))
    .sort((a, b) => b.rest - a.rest);
  for (const { i } of order) {
    if (left <= 0) break;
    floors[i] += 1;
    left -= 1;
  }
  STARS.forEach((k, i) => (counts[k] = floors[i]));

  // Nudge single reviews between neighbouring stars until the total of stars is right
  const goal = Math.round(mean * total);
  const current = () => STARS.reduce((sum, k) => sum + k * counts[k], 0);
  let guard = total * 5 + 10;
  while (current() !== goal && guard-- > 0) {
    if (current() < goal) {
      const k = [...STARS].reverse().find((s) => s < 5 && counts[s] > 0);
      if (!k) break;
      counts[k] -= 1;
      counts[(k + 1) as StarRating] += 1;
    } else {
      const k = [...STARS].reverse().find((s) => s > 1 && counts[s] > 0);
      if (!k) break;
      counts[k] -= 1;
      counts[(k - 1) as StarRating] += 1;
    }
  }
  return counts;
}

// ───────── text ─────────
const NAMES = [
  "Chinedu O.", "Amina B.", "Tosin A.", "Ngozi E.", "Ibrahim S.", "Funke A.", "Emeka N.",
  "Hauwa M.", "Seyi O.", "Blessing U.", "Kelechi I.", "Zainab Y.", "Tunde F.", "Adaeze C.",
  "Musa D.", "Folake R.", "Obinna K.", "Halima G.", "Damilola T.", "Chiamaka P.", "Yusuf A.",
  "Ifeoma L.", "Segun W.", "Bukola H.", "Uche V.", "Rashida J.", "Femi B.", "Nneka O.",
  "Sadiq L.", "Temitope S.",
];

const TITLES: Record<StarRating, string[]> = {
  5: ["Absolutely worth it", "Exactly as described", "Better than I expected", "Great quality", "Love it", "Will buy again"],
  4: ["Very good", "Good value", "Solid purchase", "Happy with it", "Nearly perfect"],
  3: ["It is okay", "Decent for the price", "Average", "Does the job"],
  2: ["Not what I expected", "Could be better", "Disappointing quality"],
  1: ["Disappointed", "Not worth it", "Would not recommend"],
};

const BODIES: Record<StarRating, string[]> = {
  5: [
    "It arrived on time and looks exactly like the pictures.",
    "The quality is far better than I expected for this price.",
    "I have used it every day for weeks and it still feels brand new.",
    "Packaging was neat and the seller was easy to reach.",
    "My friends keep asking where I got it from.",
    "Delivery to campus was quick and nothing was damaged.",
  ],
  4: [
    "Good product overall and it does what it says.",
    "Only small thing is the packaging could be better, the product itself is fine.",
    "Worth the money. I would have given five stars if delivery was a day faster.",
    "Looks good and works well so far.",
    "Slightly different shade from the photo, but I like it.",
  ],
  3: [
    "It is fine for the price, nothing special.",
    "Does the job, but I expected a bit more from the reviews.",
    "Average quality. It works, but I would not rave about it.",
    "Okay for now, let us see how long it lasts.",
  ],
  2: [
    "Quality is lower than the pictures suggest.",
    "It works, but the finishing is rough and it feels cheap.",
    "Took longer to arrive than promised and it is not quite what I expected.",
  ],
  1: [
    "It stopped working within a week.",
    "Very different from the pictures. I was disappointed.",
    "Poor quality, I would not buy this again.",
  ],
};

const DAY = 24 * 60 * 60 * 1000;
// "Today" for the sample reviews, so the demo looks the same every time
const SAMPLE_TODAY = Date.UTC(2026, 10, 29);

// ───────── the generator ─────────
export function generateReviews(
  product: Product,
  config: VariationConfig | undefined,
): Review[] {
  const total = product.reviewCount ?? 0;
  if (total <= 0 || product.rating <= 0) return [];

  const random = makeRandom(hashString(product.id));
  const pick = <T,>(list: T[]): T => list[Math.floor(random() * list.length)];

  // One entry per review, then shuffled so the stars are mixed through the list
  const counts = buildStarCounts(total, product.rating);
  const stars: StarRating[] = STARS.flatMap((k) =>
    Array.from({ length: counts[k] }, () => k),
  );
  for (let i = stars.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [stars[i], stars[j]] = [stars[j], stars[i]];
  }

  const spacing = 330 / total; // spread the reviews over the last ~11 months
  return stars.map((rating, index) => {
    const first = pick(BODIES[rating]);
    const second = pick(BODIES[rating]);
    const body = first === second ? first : `${first} ${second}`;
    const hasPhotos = rating >= 3 && random() < 0.16;
    const variant =
      config && config.variants.length > 0 ? pick(config.variants) : undefined;
    const verified = random() < 0.88;
    const daysAgo = Math.floor(index * spacing + random() * Math.max(1, spacing));
    return {
      id: `demo-${product.id}-${index + 1}`,
      productId: product.id,
      authorId: `demo-author-${hashString(`${product.id}${index}`) % 997}`,
      authorName: pick(NAMES),
      rating,
      title: pick(TITLES[rating]),
      body,
      images: hasPhotos
        ? [productImage(`${product.id}-2`), productImage(`${product.id}-3`)].slice(
            0,
            random() < 0.5 ? 1 : 2,
          )
        : [],
      createdAt: new Date(SAMPLE_TODAY - daysAgo * DAY).toISOString(),
      verifiedPurchase: verified,
      purchaseId: verified ? `demo-purchase-${product.id}-${index + 1}` : undefined,
      variantLabel:
        config && variant
          ? variantOptions(config.variations, variant)
              .map((o) => `${o.label} ${o.value}`)
              .join(", ")
          : undefined,
      helpful: Math.floor(random() * random() * 42),
    };
  });
}
