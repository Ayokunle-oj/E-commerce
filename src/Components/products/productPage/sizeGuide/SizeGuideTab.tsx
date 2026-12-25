import { useState } from "react";
import type { SizeGuide } from "../../../../data/sizeGuides";
import { showValue, type Unit } from "./units";
import UnitSwitch from "./UnitSwitch";
import SizeFigure from "./SizeFigure";
import "./sizeGuideTab.css";

function SizeGuideTab({ guide }: { guide: SizeGuide }) {
  const [unit, setUnit] = useState<Unit>("cm");
  const [system, setSystem] = useState<"standard" | "uk">("standard");
  const [index, setIndex] = useState(0);
  const [chartIndex, setChartIndex] = useState(0);
  const chart = guide.charts[chartIndex];
  const labels = system === "uk" && guide.uk ? guide.uk : guide.sizes;

  return (
    <div className="size-tab">
      <div className="size-tab__line">
        <span>Switch to</span>
        <UnitSwitch unit={unit} onChange={setUnit} />
      </div>

      {guide.stretch && (
        <div>
          <p className="size-tab__title">Stretch</p>
          <div className="size-tab__stretch">
            <span className="size-tab__on">Non</span><span>Slight</span><span>Medium</span><span>High</span>
          </div>
        </div>
      )}

      {guide.uk && (
        <label className="size-tab__system">
          Size displayed:
          <select value={system} onChange={(e) => setSystem(e.target.value === "uk" ? "uk" : "standard")}>
            <option value="standard">Standard size</option>
            <option value="uk">UK size</option>
          </select>
        </label>
      )}

      <div className="size-tab__chips">
        {labels.map((label, i) => (
          <button type="button" key={guide.sizes[i]} aria-pressed={i === index} onClick={() => setIndex(i)}>
            {label}
          </button>
        ))}
      </div>

      <SizeFigure guide={guide} index={index} unit={unit} />
      <p className="size-tab__note">Sample measurements. Measured by hand, so there may be small differences.</p>

      <div className="size-tab__switch">
        {guide.charts.map((c, i) => (
          <button type="button" key={c.name} aria-pressed={chartIndex === i} onClick={() => setChartIndex(i)}>
            {c.name}
          </button>
        ))}
      </div>
      <div className="size-tab__scroll">
        <table>
          <thead>
            <tr>
              <th>Size</th>
              {guide.uk && <th>UK</th>}
              {chart.columns.map((h) => <th key={h}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {guide.sizes.map((size, i) => (
              <tr key={size} className={i === index ? "size-tab__row-on" : undefined}>
                <th>{size}</th>
                {guide.uk && <td>{guide.uk[i]}</td>}
                {chart.values[i].map((v, n) => <td key={n}>{showValue(v, unit)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SizeGuideTab;
