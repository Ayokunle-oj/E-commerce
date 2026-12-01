import type { Faq } from "../../../data/productExtras";
import SectionCard from "./SectionCard";

interface FaqSectionProps {
  faqs: Faq[];
}

function FaqSection({ faqs }: FaqSectionProps) {
  return (
    <SectionCard id="faq" title="Frequently asked questions">
      <div className="faq-list">
        {faqs.map((faq) => (
          <details className="faq-item" key={faq.question}>
            <summary className="faq-item__question">{faq.question}</summary>
            <p className="faq-item__answer">{faq.answer}</p>
          </details>
        ))}
      </div>
    </SectionCard>
  );
}

export default FaqSection;
