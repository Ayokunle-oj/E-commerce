import { useEffect, useRef } from "react";
import JsBarcode from "jsbarcode";
import "./barcode.css";

/** A Code 128 barcode of the order ID, drawn as an image the shop can scan. */
function Barcode({ value }: { value: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    try {
      JsBarcode(svg, value, {
        format: "CODE128",
        displayValue: true,
        height: 52,
        width: 1.6,
        margin: 0,
        fontSize: 12,
        background: "transparent",
        lineColor: getComputedStyle(svg).color, // follows light and dark mode
      });
    } catch {
      svg.replaceChildren(); // an ID that cannot be encoded shows nothing rather than a broken image
    }
  }, [value]);

  return <svg ref={ref} className="barcode" role="img" aria-label={`Barcode for order ${value}`} />;
}

export default Barcode;
