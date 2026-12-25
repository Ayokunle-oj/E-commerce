import { useNavigate } from "react-router-dom";
import { SearchBar } from "../../../Components/search/SearchBar";
import { products } from "../../../Components/products/products";
import Picture from "./Picture";
import "./DiscoveryHero.css";

function DiscoveryHero() {
  const navigate = useNavigate();
  const shots = [...new Map(products.map((p) => [p.category, p])).values()].slice(0, 3);

  return (
    <header className="disc-hero">
      <div className="disc-hero__copy">
        <h1>Find your next favourite thing</h1>
        <p>Explore collections, discover new styles and find the things you’ll love.</p>
        <SearchBar
          placeholder="Search products or categories"
          onSearch={(term) => navigate(`/search?q=${encodeURIComponent(term)}`)}
        />
      </div>
      <div className="disc-hero__shots" aria-hidden="true">
        {shots.map((p) => (
          <Picture key={p.id} src={p.image} eager />
        ))}
      </div>
    </header>
  );
}

export default DiscoveryHero;
