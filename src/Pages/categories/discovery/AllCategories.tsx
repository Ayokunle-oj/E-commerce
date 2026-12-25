import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { categoryUrl, departments, inCategories } from "./catalog";
import "./AllCategories.css";

function AllCategories() {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const shown = departments
    .map((d) => ({ ...d, categories: d.categories.filter((c) => c.toLowerCase().includes(term)) }))
    .filter((d) => d.categories.length > 0);

  return (
    <section className="disc-section all" aria-labelledby="all-title">
      <h2 id="all-title" className="disc-title">All categories</h2>
      <input
        className="all__input"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Filter categories"
        aria-label="Filter categories"
      />
      {shown.length === 0 && (
        <p role="status">
          No category matches “{query}”. <Link to={`/search?q=${encodeURIComponent(query)}`}>Search products instead</Link>
        </p>
      )}
      {shown.map((d) => (
        // Remounts when filtering starts, so matches are shown open.
        <details key={`${d.name}-${term !== ""}`} className="all__group" open={term !== "" || undefined}>
          <summary>
            {d.name}
            <ChevronDown size={20} aria-hidden="true" />
          </summary>
          <ul>
            {d.categories.map((c) => (
              <li key={c}>
                <Link to={categoryUrl(c)}>
                  {c} <span>{inCategories([c]).length}</span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </section>
  );
}

export default AllCategories;
