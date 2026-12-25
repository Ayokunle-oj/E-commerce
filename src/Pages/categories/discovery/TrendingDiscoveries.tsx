import { useState } from "react";
import ProductSection from "../sub_categories/ProductSection";
import type { Product } from "../../../types/product";
import "./TrendingDiscoveries.css";

interface Props {
  lists: { key: string; title: string; subtitle: string; products: Product[] }[];
  onAddToCart: (product: Product) => void;
}

function TrendingDiscoveries({ lists, onAddToCart }: Props) {
  const [key, setKey] = useState(lists[0].key);
  const list = lists.find((l) => l.key === key) ?? lists[0];

  return (
    <div className="trend">
      <div className="trend__tabs" role="group" aria-label="Choose a product list">
        {lists.map((l) => (
          <button key={l.key} type="button" aria-pressed={l.key === key} onClick={() => setKey(l.key)}>
            {l.title}
          </button>
        ))}
      </div>
      <ProductSection
        key={list.key}
        title="What’s getting attention"
        subtitle={list.subtitle}
        products={list.products}
        layout="row"
        limit={8}
        seeAllTo={`/categories?list=${list.key}`}
        onAddToCart={onAddToCart}
        emptyMessage="Nothing here yet. Try another list."
      />
    </div>
  );
}

export default TrendingDiscoveries;
