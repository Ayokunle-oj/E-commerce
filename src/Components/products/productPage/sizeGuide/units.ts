export type Unit = "cm" | "in";

export function show(cm: number, unit: Unit): string {
  return String(unit === "cm" ? cm : Math.round((cm / 2.54) * 10) / 10);
}

export function showRange([a, b]: [number, number], unit: Unit): string {
  return `${show(a, unit)}-${show(b, unit)}`;
}

export function showValue(v: number | [number, number] | null, unit: Unit): string {
  if (v === null) return "—";
  return typeof v === "number" ? show(v, unit) : showRange(v, unit);
}
