import type { RelatedGroup } from "../../../data/related";
import SimilarItems from "./SimilarItems";

interface RelatedProductsProps {
  groups: RelatedGroup[];
}

// One row of the existing product cards for each kind of suggestion
function RelatedProducts({ groups }: RelatedProductsProps) {
  if (groups.length === 0) return null;
  return (
    <div className="related-products">
      {groups.map((group) => (
        <SimilarItems
          key={group.id}
          title={group.title}
          products={group.products}
          seeAllTo={group.seeAllTo}
        />
      ))}
    </div>
  );
}

export default RelatedProducts;
