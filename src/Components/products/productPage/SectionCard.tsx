import type { ReactNode } from "react";
import "./sections.css";

interface SectionCardProps {
  id: string; // anchor used by the section menu
  title: string;
  children: ReactNode;
}

// The frame every detail section shares. A section that has nothing to show is simply not rendered.
function SectionCard({ id, title, children }: SectionCardProps) {
  return (
    <section className="pd-section" id={id} aria-labelledby={`${id}-title`}>
      <h2 className="pd-section__title" id={`${id}-title`}>
        {title}
      </h2>
      {children}
    </section>
  );
}

export default SectionCard;
