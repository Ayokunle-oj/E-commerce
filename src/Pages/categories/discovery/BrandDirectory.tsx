import { Link } from "react-router-dom";
import { brands } from "./catalog";
import "./BrandDirectory.css";

function BrandDirectory() {
  if (brands.length === 0) return null;
  return (
    <section className="disc-section" aria-labelledby="brand-title">
      <h2 id="brand-title" className="disc-title">Brands on Quikit</h2>
      <ul className="brands">
        {brands.map((b) => (
          <li key={b.name}>
            <Link to={`/search?brand=${encodeURIComponent(b.name)}`}>
              <span className="brands__name">{b.name}</span>
              <span className="brands__kinds">{[...new Set(b.items.map((p) => p.category))].join(", ")}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default BrandDirectory;
