import { type Unit } from "./units";
import "./unitSwitch.css";

function UnitSwitch({ unit, onChange }: { unit: Unit; onChange: (u: Unit) => void }) {
  return (
    <div className="unit-switch" role="group" aria-label="Unit">
      {(["in", "cm"] as const).map((u) => (
        <button type="button" key={u} aria-pressed={unit === u} onClick={() => onChange(u)}>
          {u.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export default UnitSwitch;
