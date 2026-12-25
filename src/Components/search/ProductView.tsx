import { useCallback, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { Product } from "../../types/product";
import { useCart } from "../../context/useCart";
import { getExtras } from "../../data/productExtras";
import { getVariationConfig } from "../../data/productVariations";
import { galleryImages } from "../../data/variantUtils";
import { getRelatedGroups } from "../../data/related";
import { useReviewSummary } from "../../services/useReviewSummary";
import { useVariantSelection } from "../products/productPage/useVariantSelection";
import { usePurchaseActions } from "../products/productPage/usePurchaseActions";
import { variationGroupId } from "../products/productPage/variationIds";
import { scrollToSection } from "../products/productPage/scrollToSection";
import ProductTopBar from "../products/productPage/ProductTopBar";
import ProductGallery from "../products/productPage/ProductGallery";
import ProductSummary from "../products/productPage/ProductSummary";
import ProductPrice from "../products/productPage/ProductPrice";
import VariationSelector from "../products/productPage/VariationSelector";
import PurchasePanel from "../products/productPage/PurchasePanel";
import StickyPurchaseBar from "../products/productPage/StickyPurchaseBar";
import SizeGuideButton from "../products/productPage/sizeGuide/SizeGuideButton";
import DeliveryInfo from "../products/productPage/DeliveryInfo";
import AdditionalInfo from "../products/productPage/AdditionalInfo";
import SectionNav, { type SectionLink } from "../products/productPage/SectionNav";
import ProductDescription from "../products/productPage/ProductDescription";
import ProductSpecs from "../products/productPage/ProductSpecs";
import ProductDetailsSection from "../products/productPage/ProductDetailsSection";
import InspectionCard from "./InspectionCard";
import DeliverySection from "../products/productPage/DeliverySection";
import ReturnsSection from "../products/productPage/ReturnsSection";
import ReviewsSection from "../products/productPage/reviews/ReviewsSection";
import FaqSection from "../products/productPage/FaqSection";
import RelatedProducts from "../products/productPage/RelatedProducts";
import "../products/productPage/productPage.css";

interface ProductViewProps {
  product: Product;
  initialVariantId?: string;
}

// The whole product page for one product. It is mounted with key={product.id}, so moving to
// another product (from "Similar items", say) starts again with nothing selected.
function ProductView({ product, initialVariantId }: ProductViewProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { items, wishlist, itemCount, toggleWishlist } = useCart();

  const extras = useMemo(() => getExtras(product), [product]);
  const canBuy = (product.status ?? "active") === "active";
  const summary = useReviewSummary(product.id);

  // What the buyer has picked, and everything that follows from it
  const selection = useVariantSelection(
    product,
    getVariationConfig(product.id), // read straight from the variation data
    initialVariantId,
  );
  const { purchase, config } = selection;

  // Gallery: choosing a colour (or any option with a picture) brings that picture up.
  // Options without a picture leave the gallery where it is.
  const images = useMemo(
    () => galleryImages(extras.images?.length ? extras.images : [product.image], config),
    [extras, product.image, config],
  );
  const indexOf = (src: string | undefined) => {
    const i = src ? images.indexOf(src) : -1;
    return i >= 0 ? i : null;
  };
  const selectionKey = Object.entries(selection.selection)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => JSON.stringify([key, value]))
    .join("|");
  const [galleryState, setGalleryState] = useState(() => ({
    selectionKey,
    index: indexOf(selection.focusImage) ?? 0,
  }));
  const activeIndex =
    galleryState.selectionKey === selectionKey
      ? galleryState.index
      : (indexOf(selection.focusImage) ?? galleryState.index);
  const setActiveIndex = useCallback(
    (index: number) => setGalleryState({ selectionKey, index }),
    [selectionKey],
  );

  // "Please select a size": bring the first missing choice into view
  const focusGroup = useCallback((key: string) => {
    const el = document.getElementById(variationGroupId(key));
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    el.focus({ preventScroll: true });
  }, []);

  const actions = usePurchaseActions(product, config, purchase, canBuy, focusGroup);

  const related = useMemo(
    () => getRelatedGroups(product, new Set(items.map((i) => i.id))),
    [product, items],
  );

  const wishlisted = wishlist.some((w) => w.id === product.id);
  const goBack = () => {
    if (location.key === "default") navigate("/");
    else navigate(-1);
  };

  // Which sections exist. A section with nothing to show is not rendered or listed.
  const longText =
    extras.longDescription && extras.longDescription !== product.description
      ? extras.longDescription
      : undefined;
  const specGroups = (extras.specifications ?? []).filter((g) => g.rows.length > 0);
  const detailRows = [
    ...(product.brand ? [{ label: "Brand", value: product.brand }] : []),
    ...(extras.details ?? []),
  ];
  const hasDetails = (extras.features?.length ?? 0) > 0 || detailRows.length > 0;
  const showInspection = Boolean(product.verified && extras.inspection);
  const faqs = extras.faqs ?? [];

  const links: SectionLink[] = [
    ...(longText ? [{ id: "description", label: "Description" }] : []),
    ...(specGroups.length > 0 ? [{ id: "specifications", label: "Specifications" }] : []),
    ...(hasDetails ? [{ id: "details", label: "Details" }] : []),
    ...(showInspection ? [{ id: "inspection", label: "Inspection details" }] : []),
    ...(extras.delivery ? [{ id: "delivery", label: "Delivery" }] : []),
    ...(extras.returns ? [{ id: "returns", label: "Returns" }] : []),
    { id: "reviews", label: `Reviews (${summary.total})` },
    ...(faqs.length > 0 ? [{ id: "faq", label: "FAQs" }] : []),
  ];

  const additionalRows = [
    ...(product.brand ? [{ label: "Brand", value: product.brand }] : []),
    ...(product.category ? [{ label: "Category", value: product.category }] : []),
    ...(purchase.sku ? [{ label: "SKU", value: purchase.sku }] : []),
  ];

  return (
    <div className="product-page">
      <ProductTopBar
        wishlisted={wishlisted}
        cartCount={itemCount}
        onBack={goBack}
        onToggleWishlist={() => toggleWishlist(product)}
      />

      {!canBuy && (
        <p className="product-page__notice" role="status">
          This product is no longer available.
        </p>
      )}

      <div className="product-page__top">
        <div className="product-page__gallery">
          <ProductGallery
            images={images}
            name={product.name}
            activeIndex={activeIndex}
            onActiveChange={setActiveIndex}
          />
        </div>

        <div className="product-page__info">
          <div className="product-page__head">
            <ProductSummary
              name={product.name}
              rating={summary.average}
              reviewCount={summary.total}
              sold={product.sold}
              verified={product.verified}
              brand={product.brand}
              onShowReviews={() => scrollToSection("reviews")}
            />
            <ProductPrice
              price={purchase.price}
              priceMax={purchase.priceMax}
              oldPrice={purchase.oldPrice}
              discount={purchase.discount}
            />
            {product.description && (
              <p className="product-page__summary">{product.description}</p>
            )}
          </div>

          {config && (
            <VariationSelector
              definitions={config.variations}
              variants={config.variants}
              selection={selection.selection}
              onSelect={selection.select}
              onClear={selection.clear}
              errorKeys={actions.errorKeys}
              notice={selection.notice}
              sizeAction={<SizeGuideButton productId={product.id} />}
            />
          )}

          <PurchasePanel
            purchase={purchase}
            actions={actions}
            canBuy={canBuy}
            name={product.name}
          />

          <DeliveryInfo delivery={extras.delivery} />
          <AdditionalInfo rows={additionalRows} />
        </div>
      </div>

      <div className="product-page__sections">
        <SectionNav sections={links} />

        {longText && (
          <div id="description" className="pd-anchor">
            <ProductDescription text={longText} />
          </div>
        )}
        <ProductSpecs groups={specGroups} />
        {hasDetails && <ProductDetailsSection features={extras.features} rows={detailRows} />}
        {showInspection && extras.inspection && (
          <div id="inspection" className="pd-anchor">
            <InspectionCard
              quality={product.quality}
              checks={extras.inspection.checks}
              note={extras.inspection.note}
              checkedOn={extras.inspection.checkedOn}
            />
          </div>
        )}
        {extras.delivery && <DeliverySection delivery={extras.delivery} />}
        {extras.returns && <ReturnsSection policy={extras.returns} />}
        <ReviewsSection product={product} preview />
        {faqs.length > 0 && <FaqSection faqs={faqs} />}

        <RelatedProducts groups={related} />
      </div>

      <StickyPurchaseBar
        purchase={purchase}
        actions={actions}
        canBuy={canBuy}
        name={product.name}
      />
    </div>
  );
}

export default ProductView;
