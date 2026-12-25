import "./sizeDiagrams.css";

export function Tag({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <g>
      <rect className="size-diagram__tag" x={x - 34} y={y - 12} width="68" height="24" rx="12" />
      <text x={x} y={y + 5} textAnchor="middle">{text}</text>
    </g>
  );
}

export function BodyDiagram({ waist, hips, height }: { waist: string; hips: string; height: string }) {
  return (
    <svg className="size-diagram" viewBox="0 0 200 360" role="img" aria-label={`Body: waist ${waist}, hips ${hips}, height ${height}`}>
      <circle className="size-diagram__line" cx="75" cy="32" r="22" />
      <path className="size-diagram__line" d="M65 53v12L38 78 22 190h13l18-84 4 56-6 54 8 130h13l3-124 3 124h13l8-130-6-54 4-56 18 84h13L112 78 85 65V53" />
      <path className="size-diagram__mark" d="M52 112q23 9 46 0M56 156q19 8 38 0M52 185q23 9 46 0M175 10v336" />
      <Tag x={75} y={160} text={waist} />
      <Tag x={75} y={193} text={hips} />
      <Tag x={164} y={180} text={height} />
    </svg>
  );
}

export function GarmentDiagram({ waist, hips, inseam }: { waist: string; hips: string; inseam: string }) {
  return (
    <svg className="size-diagram" viewBox="0 0 200 360" role="img" aria-label={`Trousers: waist ${waist}, hips ${hips}, inseam ${inseam}`}>
      <path className="size-diagram__line" d="M40 90h120l14 220h-58l-16-160-16 160H26zM40 104h120" />
      <path className="size-diagram__mark" d="M40 90h120M34 140l66 6 66-6M98 150l-14 160" />
      <Tag x={100} y={90} text={waist} />
      <Tag x={100} y={142} text={hips} />
      <Tag x={90} y={232} text={inseam} />
    </svg>
  );
}
