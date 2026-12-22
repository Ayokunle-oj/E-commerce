import { useState } from "react";
import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import HelpBack from "./HelpBack";
import FaqList from "./FaqList";
import ContactOptions from "./ContactOptions";
import { FAQS } from "./helpData";
import "./helpCenter.css";

const TOPICS = ["All", ...new Set(FAQS.map((f) => f.topic))];

export default function HelpCenter() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("All");
  const words = query.trim().toLowerCase();
  const items = FAQS.filter((f) =>
    words
      ? `${f.q} ${f.a}`.toLowerCase().includes(words)
      : topic === "All" || f.topic === topic,
  );

  return (
    <div className="help">
      <HelpBack />
      <h1>How can we help?</h1>
      <input
        className="help_search"
        type="search"
        value={query}
        maxLength={80}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search your problem"
        aria-label="Search help"
      />
      <Link className="help_order" to="/account/orders">
        <Package size={22} aria-hidden /> Get help with an order
      </Link>
      <div className="help_topics">
        {TOPICS.map((t) => (
          <button
            key={t}
            aria-pressed={!words && topic === t}
            onClick={() => {
              setTopic(t);
              setQuery("");
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <FaqList items={items} />
      <p>
        <Link to="/refund-policy">Read the return and refund policy</Link>
      </p>
      <ContactOptions />
    </div>
  );
}
