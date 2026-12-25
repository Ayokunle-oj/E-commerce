import type { SizeGuide } from "../../../../data/sizeGuides";
import { showValue, type Unit } from "./units";
import { BodyDiagram, GarmentDiagram, Tag } from "./SizeDiagrams";

const SHAPES = {
  tops: "M70 110l30-20q30 18 60 0l30 20 34 44-32 24-12-16v128H80V162l-12 16-32-24z",
  shoes: "M130 90c42 0 54 45 42 90-10 40-4 60-6 90-2 32-18 50-40 50s-40-20-38-55c2-30-16-55-12-95 4-48 24-80 54-80z",
  bracelet: "M130 130a70 70 0 1 0 .1 0zm0 16a54 54 0 1 1-.1 0z",
  desk: "M40 140h180v100H40zM55 240v60M205 240v60",
};

// The drawing for one size, with its numbers on it
function SizeFigure({ guide, index, unit }: { guide: SizeGuide; index: number; unit: Unit }) {
  const text = guide.charts.map((c) => c.values[index].map((v) => showValue(v, unit)));
  if (guide.kind === "trousers") {
    const [body, product] = text;
    return (
      <div className="size-tab__figures">
        <BodyDiagram waist={body[0]} hips={body[1]} height={body[2]} />
        <GarmentDiagram waist={product[0]} hips={product[1]} inseam={product[2]} />
      </div>
    );
  }
  const [first, second] = text[0];
  return (
    <svg className="size-figure" viewBox="0 0 260 340" role="img" aria-label={text[0].join(" by ")}>
      <path className="size-diagram__line" d={SHAPES[guide.kind]} />
      {guide.kind === "tops" && <><path className="size-diagram__mark" d="M80 180h100" /><Tag x={130} y={180} text={first} /></>}
      {guide.kind === "shoes" && <><path className="size-diagram__mark" d="M50 90v230" /><Tag x={50} y={200} text={first} /></>}
      {guide.kind === "bracelet" && <Tag x={130} y={200} text={first} />}
      {guide.kind === "desk" && <><Tag x={130} y={140} text={first} /><Tag x={220} y={190} text={second} /></>}
    </svg>
  );
}

export default SizeFigure;
