import "./Picture.css";

// Decorative product picture: the link or heading beside it names it.
function Picture({ src, eager }: { src?: string; eager?: boolean }) {
  return (
    <span className="disc-picture">
      {src && (
        <img
          src={src}
          alt=""
          width={400}
          height={400}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onError={(e) => (e.currentTarget.style.visibility = "hidden")}
        />
      )}
    </span>
  );
}

export default Picture;
