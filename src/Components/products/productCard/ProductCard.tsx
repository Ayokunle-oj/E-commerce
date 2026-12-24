import { memo, useState } from "react";
import { Link } from "react-router-dom";
import { ImageOff, Star } from "lucide-react";
import type { Product } from "../../../types/product";
import { getVariationConfig } from "../../../data/productVariations";
import QualityRing from "./QualityRing";
import WishlistHeart from "./WishlistHeart";
import CardCartButton from "./CardCartButton";
import ColorDots from "../productGrid/ColorDots";
import "./ProductCard.css";

interface ProductCardProps {
  product: Product;
  /** Not used: the card adds to the cart by itself. Kept so existing pages still compile. */
  onAddToCart?: (product: Product) => void;
  /** True for the first cards on screen: their pictures load first. */
  priority?: boolean;
}

const formatNaira = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

function ProductCard({ product, priority }: ProductCardProps) {
  const {
    id,
    name,
    price,
    oldPrice,
    stock,
    image,
    verified,
    quality,
    rating,
    sold,
  } = product;
  const off =
    oldPrice !== undefined && oldPrice > price
      ? Math.round((1 - price / oldPrice) * 100)
      : 0;
  const colors =
    getVariationConfig(id)
      ?.variations.find((v) => v.display === "swatches")
      ?.options.filter((o) => o.swatch) ?? [];
  const [color, setColor] = useState<{ value: string; image?: string }>();
  const [failed, setFailed] = useState<string>();
  const shown = color?.image ?? image;

  return (
    <article className="grid-card">
      <div className="grid-card__media">
        {shown && failed !== shown ? (
          <img
            className="grid-card__image"
            src={shown}
            alt=""
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            onError={() => setFailed(shown)}
          />
        ) : (
          <ImageOff size={32} aria-hidden="true" />
        )}
        <WishlistHeart product={product} />
        <CardCartButton product={product} />
      </div>

      <Link className="grid-card__name" to={`/product/${id}`} title={name}>
        {name}
      </Link>
      <p className="grid-card__price">{formatNaira(price)}</p>
      {off > 0 && (
        <p className="grid-card__was">
          <s aria-label={`Was ${formatNaira(oldPrice!)}`}>
            {formatNaira(oldPrice!)}
          </s>
          <span>-{off}%</span>
        </p>
      )}
      <div className="grid-card__meta">
        <Star size={12} aria-hidden="true" />
        <strong aria-label={`Rated ${rating} out of 5`}>
          {rating.toFixed(1)}
        </strong>
        <span>{sold.toLocaleString("en-NG")} sold</span>
        {verified && <QualityRing quality={quality} verified={verified} />}
        {stock <= 0 && <span className="grid-card__soldout">Sold out</span>}
      </div>
      {colors.length > 1 && (
        <ColorDots
          options={colors}
          selected={color?.value}
          onSelect={setColor}
        />
      )}
    </article>
  );
}
export default memo(ProductCard);
