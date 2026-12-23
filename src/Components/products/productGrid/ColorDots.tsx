import type { VariationOption } from "../../../types/variation";
import "./ColorDots.css";

const MAX = 5;

interface Props {
  options: VariationOption[];
  selected?: string;
  onSelect: (option: VariationOption) => void;
}

function ColorDots({ options, selected, onSelect }: Props) {
  return (
    <div className="color-dots">
      {options.slice(0, MAX).map((option) => (
        <button key={option.value} type="button" className="color-dots__dot" aria-label={option.label ?? option.value} aria-pressed={selected === option.value} onClick={() => onSelect(option)}>
          <span style={{ background: option.swatch }} />
        </button>
      ))}
      {options.length > MAX && <span className="color-dots__more">+{options.length - MAX}</span>}
    </div>
  );
}
export default ColorDots;
