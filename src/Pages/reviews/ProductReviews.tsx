import { Link, useNavigate, useLocation, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { products } from "../../Components/products/products";
import ReviewsSection from "../../Components/products/productPage/reviews/ReviewsSection";
import NotFound from "../../Components/errorBoundary/NotFound";
import "./productReviews.css";

// The route /product/:id/reviews. Every review of one product.
function ProductReviews() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const product = products.find((p) => p.id === id || (p.slug !== undefined && p.slug === id));
  if (!product || product.status === "draft") return <NotFound />;

  return (
    <div className="product-reviews">
      <header className="product-reviews__top">
        <button
          type="button"
          aria-label="Back"
          onClick={() =>
            location.key === "default" ? navigate(`/product/${product.id}`) : navigate(-1)
          }
        >
          <ArrowLeft size={22} aria-hidden="true" />
        </button>
        <h1>Reviews</h1>
      </header>
      <Link className="product-reviews__item" to={`/product/${product.id}`}>
        <img src={product.image} alt="" />
        <span>{product.name}</span>
      </Link>
      <ReviewsSection key={product.id} product={product} />
    </div>
  );
}

export default ProductReviews;
