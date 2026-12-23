import { memo, useState } from "react";
import { Link } from "react-router-dom";
import { ImageOff, ShieldCheck } from "lucide-react";
import type { Product } from "../../../types/product";
import { getVariationConfig } from "../../../data/productVariations";
import QualityRing from "../productGrid/QualityRing";
import CardCartButton from "../productGrid/CardCartButton";
import ColorDots from "../productGrid/ColorDots";
import "./ProductCard.css";

interface ProductCardProps {
  product: Product;
  /** Not used: the card adds to the cart by itself. Kept so existing pages still compile. */
  onAddToCart?: (product: Product) => void;
}

const formatNaira = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

function ProductCard({ product }: ProductCardProps) {
  const {
    id,
    name,
    price,
    oldPrice,
    priceMax,
    stock,
    image,
    verified,
    quality,
  } = product;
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
            loading="lazy"
            decoding="async"
            onError={() => setFailed(shown)}
          />
        ) : (
          <ImageOff size={32} aria-hidden="true" />
        )}
        {verified && (
          <span className="grid-card__verified">
            <ShieldCheck size={12} aria-hidden="true" />
            Verified
          </span>
        )}
        {stock <= 0 && <span className="grid-card__soldout">Sold out</span>}
        {quality !== undefined && <QualityRing quality={quality} />}
        <CardCartButton product={product} />
      </div>

      <Link className="grid-card__name" to={`/product/${id}`} title={name}>
        {name}
      </Link>
      <p className="grid-card__prices">
        <span className="grid-card__price">
          {priceMax !== undefined && priceMax > price && "From "}
          {formatNaira(price)}
        </span>
        {oldPrice !== undefined && oldPrice > price && (
          <s aria-label={`Was ${formatNaira(oldPrice)}`}>
            {formatNaira(oldPrice)}
          </s>
        )}
      </p>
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
