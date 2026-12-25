// SAMPLE measurements in cm. Replace each chart with your supplier's real numbers.
export type Value = number | [number, number] | null;

export interface Chart {
  name: string;
  columns: string[];
  values: Value[][]; // one line per size, in the same order as `sizes`
}

export interface SizeGuide {
  kind: "trousers" | "tops" | "shoes" | "bracelet" | "desk";
  sizes: string[];
  uk?: string[];
  charts: Chart[];
  stretch?: boolean;
  how: string[];
  // What the shopper measures. `column` is the column of the first chart to compare with.
  fit?: {
    name: string;
    column: number;
    min: number;
    max: number;
    start: number;
  }[];
}

export const trousers: SizeGuide = {
  kind: "trousers",
  sizes: ["S", "M", "L", "XL", "XXL", "XXXL"],
  uk: ["31", "32", "34", "36", "38", "40-42"],
  stretch: true,
  charts: [
    {
      name: "Body chart",
      columns: ["Waist", "Hips", "Height"],
      values: [
        [
          [78, 82],
          [94, 98],
          [170, 175],
        ],
        [
          [82, 86],
          [98, 102],
          [175, 180],
        ],
        [
          [86, 91],
          [102, 107],
          [180, 185],
        ],
        [
          [91, 96],
          [107, 112],
          [185, 190],
        ],
        [
          [96, 102],
          [112, 118],
          [185, 190],
        ],
        [
          [103, 109],
          [119, 125],
          [190, 195],
        ],
      ],
    },
    {
      name: "Product chart",
      columns: ["Waist", "Hips", "Inseam"],
      values: [
        [73, 110, 71],
        ...Array.from({ length: 5 }, () => [null, null, null]),
      ],
    },
  ],
  how: [
    "Waist: measure the thinnest part of your waist.",
    "Hips: measure the fullest part of your hips.",
  ],
  fit: [
    { name: "Waist size", column: 0, min: 60, max: 130, start: 95 },
    { name: "Hip size", column: 1, min: 80, max: 140, start: 105 },
  ],
};

const tops = (sizes: string[], chest: [number, number][]): SizeGuide => ({
  kind: "tops",
  sizes,
  stretch: true,
  charts: [
    { name: "Body chart", columns: ["Chest"], values: chest.map((c) => [c]) },
  ],
  how: [
    "Chest: measure around the fullest part, under your arms, with the tape flat.",
  ],
  fit: [{ name: "Chest size", column: 0, min: 70, max: 140, start: 95 }],
});

const shoes: SizeGuide = {
  kind: "shoes",
  sizes: ["40", "41", "42", "43", "44"],
  uk: ["6.5", "7", "8", "9", "9.5"],
  charts: [
    {
      name: "Foot chart",
      columns: ["Foot length"],
      values: [[25], [26], [26.5], [27.5], [28]],
    },
  ],
  how: [
    "Stand on a sheet of paper against a wall.",
    "Mark your longest toe and measure from the wall to the mark.",
  ],
  fit: [{ name: "Foot length", column: 0, min: 22, max: 31, start: 26 }],
};

const bracelet: SizeGuide = {
  kind: "bracelet",
  sizes: ["Small", "Medium", "Large"],
  charts: [
    {
      name: "Wrist chart",
      columns: ["Wrist"],
      values: [[[14, 16]], [[16, 18]], [[18, 20]]],
    },
  ],
  how: [
    "Wrap a tape or a strip of paper around your wrist, just below the wrist bone.",
  ],
  fit: [{ name: "Wrist size", column: 0, min: 12, max: 23, start: 16 }],
};

const desk: SizeGuide = {
  kind: "desk",
  sizes: ["100 × 50", "120 × 60", "140 × 70"],
  charts: [
    {
      name: "Desk top",
      columns: ["Width", "Depth"],
      values: [
        [100, 50],
        [120, 60],
        [140, 70],
      ],
    },
  ],
  how: [
    "Measure the width and depth of the space where the desk will go.",
    "Leave extra room behind for your chair.",
  ],
};

// Product id -> chart
export const sizeGuides: Record<string, SizeGuide> = {
  p04: shoes,
  p09: tops(
    ["XS", "S", "M", "L", "XL", "XXL"],
    [
      [82, 88],
      [88, 96],
      [96, 104],
      [104, 112],
      [112, 120],
      [120, 128],
    ],
  ),
  p10: tops(
    ["S", "M", "L", "XL"],
    [
      [88, 96],
      [96, 104],
      [104, 112],
      [112, 120],
    ],
  ),
  p16: bracelet,
  p27: desk,
};
