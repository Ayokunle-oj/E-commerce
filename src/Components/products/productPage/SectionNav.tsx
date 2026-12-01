import { scrollToSection } from "./scrollToSection";
import "./sections.css";

export interface SectionLink {
  id: string;
  label: string;
}

interface SectionNavProps {
  sections: SectionLink[];
}

// Jump links to the sections below. Only sections that exist are listed.
function SectionNav({ sections }: SectionNavProps) {
  if (sections.length < 2) return null;
  return (
    <nav className="section-nav" aria-label="Product sections">
      <ul className="section-nav__list">
        {sections.map((s) => (
          <li key={s.id}>
            <button type="button" className="section-nav__chip" onClick={() => scrollToSection(s.id)}>
              {s.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default SectionNav;
