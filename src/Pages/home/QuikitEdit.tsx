import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { productImage } from "../../data/productImage";
import "./QuikitEdit.css";

// One editorial feature. To change the story, edit these values.
const FEATURE = {
  image: productImage("p10"),
  alt: "A folded navy shirt with glasses, a glass of water and a green leaf on a wooden table",
  to: "/categories?list=wardrobe",
};

function QuikitEdit() {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);

  // Fades in once, the first time it scrolls into view.
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className={`quikit-edit${seen ? " quikit-edit--seen" : ""}`}
      aria-labelledby="quikit-edit-title"
    >
      <div className="quikit-edit__media">
        <img
          src={FEATURE.image}
          alt={FEATURE.alt}
          width={800}
          height={1200}
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="quikit-edit__copy">
        <h2 id="quikit-edit-title">The Quikit Edit</h2>
        <p className="quikit-edit__line">A little something for every day.</p>
        <p className="quikit-edit__text">
          Easy pieces for lectures, errands and whatever comes after.
        </p>
        <Link className="quikit-edit__link" to={FEATURE.to}>
          Explore the edit
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export default QuikitEdit;
