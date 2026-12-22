import "./infoList.css";

export interface InfoItem { title: string; text: string; tag?: string }

export default function InfoList({ title, items }: { title: string; items: InfoItem[] }) {
  return (
    <section className="infoList">
      <h2>{title}</h2>
      {items.map((item) => (
        <details key={item.title}>
          <summary>{item.title}{item.tag && <small>{item.tag}</small>}</summary>
          <p>{item.text}</p>
        </details>
      ))}
    </section>
  );
}
