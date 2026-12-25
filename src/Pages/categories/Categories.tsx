import { useEffect, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { SearchBar } from "../../Components/search/SearchBar";
import CategoryChips from "../categories/sub_categories/CategoryChips";
import ProductSection from "../categories/sub_categories/ProductSection";
import AdBoard from "../../Components/Adborad/AdBoard";
import { categoryAds } from "../../types/ads";
import { products } from "../../Components/products/products";
import type { Product } from "../../types/product";
import { useCart } from "../../context/useCart";
import { categories as categoryList, EDITS, inCategories } from "./discovery/catalog";
import DiscoveryHero from "./discovery/DiscoveryHero";
import DepartmentShowcase from "./discovery/DepartmentShowcase";
import InterestCollections from "./discovery/InterestCollections";
import TrendingDiscoveries from "./discovery/TrendingDiscoveries";
import BrandDirectory from "./discovery/BrandDirectory";
import AllCategories from "./discovery/AllCategories";
import "./categories.css";

interface CuratedList {
  key: string; // used in the address: /categories?list=verified
  title: string;
  subtitle: string;
  tone: "green" | "gold" | "dark" | "red";
  products: Product[];
}

function Categories() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { addToCart } = useCart();

  // Ready-made lists. Each one is just a filtered list handed to a ProductSection.
  const lists = useMemo<CuratedList[]>(
    () => [
      {
        key: "verified",
        title: "Verified favourites",
        subtitle: "Checked by us, with top quality scores",
        tone: "green",
        products: products
          .filter((p) => p.verified && (p.quality ?? 0) >= 85)
          .sort((a, b) => (b.quality ?? 0) - (a.quality ?? 0)),
      },
      {
        key: "best-sellers",
        title: "Best sellers",
        subtitle: "What students buy most",
        tone: "gold",
        products: [...products].sort((a, b) => b.sold - a.sold),
      },
      {
        key: "under-10k",
        title: "Under ₦10,000",
        subtitle: "Easy on the pocket",
        tone: "dark",
        products: products
          .filter((p) => p.price < 10000 && p.stock > 0)
          .sort((a, b) => a.price - b.price),
      },
      {
        key: "price-drops",
        title: "Price drops",
        subtitle: "Cheaper than before",
        tone: "red",
        products: products.filter(
          (p) => p.oldPrice !== undefined && p.oldPrice > p.price,
        ),
      },
    ],
    [],
  );

  // What the page shows lives in the address: ?cat=Bags or ?list=verified.
  const activeCategory = params.get("cat");
  const listKey = activeCategory ? null : params.get("list");
  const edit = EDITS.find((e) => e.key === listKey);
  const activeList = edit
    ? { tone: "plain" as const, title: edit.title, subtitle: edit.text, products: inCategories(edit.categories) }
    : (lists.find((l) => l.key === listKey) ?? null);
  const inCategory = activeCategory ? inCategories([activeCategory]) : [];

  // Changing only the query string does not scroll, so go to the top of a new view.
  useEffect(() => {
    if (activeCategory || listKey) window.scrollTo(0, 0);
  }, [activeCategory, listKey]);

  const count = (n: number) => `${n} ${n === 1 ? "product" : "products"}`;
  const back = (
    <Link className="categories_back" to="/categories">
      <ArrowLeft size={16} aria-hidden="true" />
      All categories
    </Link>
  );

  if (!activeCategory && !activeList) {
    return (
      <div className="categories_container categories_discover">
        <DiscoveryHero />
        <DepartmentShowcase />
        <InterestCollections />
        <TrendingDiscoveries lists={lists} onAddToCart={addToCart} />
        <AdBoard ads={categoryAds} label="Offers on Categories" />
        <BrandDirectory />
        <AllCategories />
      </div>
    );
  }

  return (
    <div className="categories_container">
      <header className="categories_top">
        <h1 className="categories_title">{activeCategory ?? "Collections"}</h1>
        <div className="categories_search">
          <SearchBar
            placeholder="Search products"
            onSearch={(term) => navigate(`/search?q=${encodeURIComponent(term)}`)}
          />
        </div>
        <div className="categories_chips">
          <CategoryChips
            categories={categoryList}
            selected={activeCategory}
            onSelect={(c) => setParams(c ? { cat: c } : {})}
          />
        </div>
      </header>

      <div className="categories_sections">
        {back}
        <ProductSection
          tone={activeList?.tone ?? "plain"}
          title={activeList?.title ?? activeCategory ?? ""}
          subtitle={activeList ? `${activeList.subtitle} · ${count(activeList.products.length)}` : count(inCategory.length)}
          products={activeList?.products ?? inCategory}
          onAddToCart={addToCart}
          emptyMessage="No products here yet. Go back to all categories to keep browsing."
        />
      </div>
    </div>
  );
}

export default Categories;
