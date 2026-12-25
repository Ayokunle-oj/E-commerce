import { Link } from "react-router-dom";
import { categoryUrl, departments, inCategories } from "./catalog";
import Picture from "./Picture";
import "./DepartmentShowcase.css";

function DepartmentShowcase() {
  return (
    <section className="disc-section" aria-labelledby="dept-title">
      <h2 id="dept-title" className="disc-title">Browse by department</h2>
      <div className="dept">
        {departments.map((d) => (
          <article key={d.name} className="dept__tile">
            <Link className="dept__lead" to={categoryUrl(d.categories[0])}>
              <Picture src={inCategories([d.categories[0]])[0]?.image} />
              <span className="dept__name">{d.name}</span>
              <span className="dept__note">{d.note}</span>
            </Link>
            <ul className="dept__links">
              {d.categories.map((c) => (
                <li key={c}><Link to={categoryUrl(c)}>{c}</Link></li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

export default DepartmentShowcase;
