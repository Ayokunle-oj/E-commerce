interface ProductDescriptionProps {
  text: string;
}

function ProductDescription({ text }: ProductDescriptionProps) {
  return (
    <section className="pd-section" aria-labelledby="description-title">
      <h2 className="pd-section__title" id="description-title">
        About this product
      </h2>
      <p className="product-description__text">{text}</p>
    </section>
  );
}

export default ProductDescription;
