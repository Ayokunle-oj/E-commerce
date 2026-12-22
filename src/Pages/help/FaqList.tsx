import type { Faq } from "./helpData";
import "./faqList.css";

export default function FaqList({ items }: { items: Faq[] }) {
  if (!items.length) return <p className="faq_empty">No answer matches that. Chat with us below.</p>;
  return (
    <div className="faq_list">
      {items.map((f) => (
        <details key={f.q} className="faq_item">
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
