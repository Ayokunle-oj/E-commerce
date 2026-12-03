import { useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { products } from "../products";
import { useCart } from "../../../context/useCart";
import ProductView from "../../search/ProductView";
import "./productPage.css";

// The route /product/:id. Finds the product (by id or slug) and hands it to the page.
// /product/p04?variant=p04-42-black opens it with that variant already chosen.
// With no link variant, the variant most recently added to the cart is chosen, so coming back
// to a product shows what you already picked.
function ProductPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { items } = useCart();

  const product = useMemo(
    () => products.find((p) => p.id === id || (p.slug !== undefined && p.slug === id)),
    [id],
  );

  // Drafts are not public. Archived products still open, but cannot be bought.
  if (!product || product.status === "draft") {
    return (
      <div className="product-page product-page--missing">
        <h1 className="product-page__missing-title">Product not found</h1>
        <p className="product-page__missing-text">
          This product may have been removed, or the link is wrong.
        </p>
        <Link className="product-page__missing-link" to="/">
          Back to home
        </Link>
      </div>
    );
  }

  const inCartVariantId = items.findLast(
    (i) => i.id === product.id && i.variantId !== undefined,
  )?.variantId;

  return (
    <ProductView
      key={product.id}
      product={product}
      initialVariantId={params.get("variant") ?? inCartVariantId}
    />
  );
}

export default ProductPage;
