import { useState } from "react";
import type { SizeGuide } from "../../../../data/sizeGuides";
import { show, type Unit } from "./units";
import UnitSwitch from "./UnitSwitch";
import "./sizeRecommend.css";

function SizeRecommend({ guide }: { guide: SizeGuide }) {
  const fit = guide.fit ?? [];
  const storageKey = `measurements-${guide.kind}`;
  const [unit, setUnit] = useState<Unit>("cm");
  const [body, setBody] = useState<number[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "");
      if (Array.isArray(saved) && saved.length === fit.length && saved.every(Number.isFinite)) return saved;
    } catch {
      // nothing saved, or storage is blocked
    }
    return fit.map((f) => f.start);
  });
  const [result, setResult] = useState("");

  function submit() {
    // The smallest size that is big enough for every measurement
    const i = guide.charts[0].values.findIndex((line) =>
      fit.every((f, n) => {
        const v = line[f.column];
        return v !== null && body[n] <= (typeof v === "number" ? v : v[1]);
      }),
    );
    setResult(i < 0 ? "No size in this chart is big enough." : `We recommend size ${guide.sizes[i]}.`);
    try {
      localStorage.setItem(storageKey, JSON.stringify(body));
    } catch {
      // still show the answer
    }
  }

  return (
    <div className="size-rec">
      <p>Add your measurements. They are saved in this browser only.</p>
      <UnitSwitch unit={unit} onChange={setUnit} />
      {fit.map((f, n) => (
        <label key={f.name}>
          <span className="size-rec__head">
            {f.name}
            <output>{show(body[n], unit)} {unit}</output>
          </span>
          <input
            type="range"
            min={f.min}
            max={f.max}
            step="0.5"
            value={body[n]}
            onChange={(e) => {
              setBody(body.map((v, i) => (i === n ? Number(e.target.value) : v)));
              setResult("");
            }}
          />
        </label>
      ))}
      <h3>How to measure?</h3>
      <ul className="size-rec__how">
        {guide.how.map((line) => <li key={line}>{line}</li>)}
      </ul>
      <div className="size-rec__foot">
        <p role="status">{result}</p>
        <button type="button" onClick={submit}>Submit</button>
      </div>
    </div>
  );
}

export default SizeRecommend;
