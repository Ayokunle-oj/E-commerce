import { useEffect } from "react";
import { preloadImages } from "../../data/preloadImages";
import { useSearchParams } from "react-router-dom";
import CategoryTabs from "./CategoryTabs";
import SuggestedPicks from "../../Components/suggestion/SuggestedPicks";
import QuikitEdit from "./QuikitEdit";
import AdBoard from "../../Components/Adborad/AdBoard";
import ProductGrid from "../../Components/products/productGrid/ProductGrid";
import { products } from "../../Components/products/products";
const first = ["Fashion", "Shoes", "Bags", "Phones"];
const tabs = [
  ...new Set(["All", ...first, ...products.flatMap((p) => p.category ?? [])]),
];

function Home() {
  const [params, setParams] = useSearchParams();
  const active = params.get("tab") ?? "All";
  useEffect(() => preloadImages(products.map((p) => p.image)), []);
  const shown =
    active === "All" ? products : products.filter((p) => p.category === active);
  return (
    <>
      <AdBoard />
      <SuggestedPicks />
      <QuikitEdit />
      <CategoryTabs
        tabs={tabs}
        active={active}
        onChange={(tab) =>
          setParams(tab === "All" ? {} : { tab }, { replace: true })
        }
      />
      <ProductGrid products={shown} />
    </>
  );
}

export default Home;
