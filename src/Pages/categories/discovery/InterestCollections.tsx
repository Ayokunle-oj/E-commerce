import { Link } from "react-router-dom";
import { EDITS, inCategories } from "./catalog";
import Picture from "./Picture";
import "./InterestCollections.css";

function InterestCollections() {
  return (
    <section className="disc-section" aria-labelledby="edit-title">
      <h2 id="edit-title" className="disc-title">Shop by how you live</h2>
      <ul className="edits">
        {EDITS.map((edit) => {
          const items = inCategories(edit.categories);
          return items.length === 0 ? null : (
            <li key={edit.key}>
              <Link to={`/categories?list=${edit.key}`} className="edits__link">
                <span className="edits__shots">
                  {items.slice(0, 3).map((p) => <Picture key={p.id} src={p.image} />)}
                </span>
                <span className="edits__title">{edit.title}</span>
                <span className="edits__text">{edit.text}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default InterestCollections;
