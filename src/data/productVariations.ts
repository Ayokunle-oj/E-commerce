import { productImage } from "./productImage";
// Variation data of each product: WHAT the buyer can choose (variations) and WHICH combinations
// can really be bought, with their own price, stock and pictures (variants).
//
// ALL OF THIS IS SAMPLE DATA for building and testing the product page, one product for each kind
// of variation. Real data comes from the admin dashboard / Supabase later: it only has to provide
// the same two lists per product (see types/variation.ts). The product page needs no code change.
//
//   Product         What it shows
//   p01 Backpack    one variation (colour swatches with pictures)
//   p02 Crossbody   colour swatches + design buttons (bags), one design/colour combination missing
//   p03 Phone       storage cards + colour swatches, some combinations missing, one sold out
//   p04 Sneakers    size buttons + colour swatches, price depends on size, size 44 sold out,
//                   grey only in some sizes, grey has no picture of its own
//   p08 Laptop      RAM buttons + storage cards, one combination missing
//   p09 Tee         size + colour, sizes out of stock
//   p10 Hoodie      size + colour + material (dropdown), price depends on material
//   p16 Bracelet    size + colour (accessories)
//   p17 Serum       one variation (volume)
//   p25 Foundation  shade swatches + volume (beauty)
//   p26 Rice        weight cards (groceries)
//   p27 Desk        dimensions cards + material dropdown + colour (furniture)
//   everything else has no variations at all
import type {
  ProductVariant,
  VariationConfig,
  VariationDefinition,
} from "../types/variation";
import { validateVariationConfig } from "./variantUtils";

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const skuPart = (text: string) => text.toUpperCase().replace(/[^A-Z0-9]+/g, "");

const pic = (name: string) => productImage(`variants/${name}`);

interface Offer {
  price: number;
  oldPrice?: number;
  stock: number;
  images?: string[];
}

/**
 * Builds the variants of a product from a rule. The rule gets one combination
 * (variation key -> option value) and returns its offer, or null when that combination
 * does not exist. Combinations are generated in the order the variations are listed.
 */
function build(
  productId: string,
  skuPrefix: string,
  variations: VariationDefinition[],
  rule: (options: Record<string, string>) => Offer | null,
): VariationConfig {
  let combos: Record<string, string>[] = [{}];
  for (const d of variations) {
    combos = combos.flatMap((c) =>
      d.options.map((o) => ({ ...c, [d.key]: o.value })),
    );
  }
  const variants: ProductVariant[] = combos.flatMap((options) => {
    const offer = rule(options);
    if (!offer) return [];
    return [
      {
        id: `${productId}-${variations.map((d) => slug(options[d.key])).join("-")}`,
        sku: `${skuPrefix}-${variations.map((d) => skuPart(options[d.key])).join("-")}`,
        options,
        ...offer,
      },
    ];
  });
  return { variations, variants };
}

const colours = {
  black: { value: "black", label: "Black", swatch: "#1f2937" },
  white: { value: "white", label: "White", swatch: "#f5f5f5" },
};

const CONFIGS: Record<string, VariationConfig> = {
  // One variation: colour. Every colour has its own picture.
  p01: build(
    "p01",
    "URB-BP",
    [
      {
        key: "colour",
        label: "Colour",
        display: "swatches",
        options: [
          { ...colours.black, image: pic("p01-black") },
          {
            value: "navy",
            label: "Navy",
            swatch: "#1e3a8a",
            image: pic("p01-navy"),
          },
          {
            value: "grey",
            label: "Grey",
            swatch: "#6b7280",
            image: pic("p01-grey"),
          },
        ],
      },
    ],
    (o) => ({
      price: 18500,
      oldPrice: 24000,
      stock: { black: 12, navy: 8, grey: 4 }[o.colour] ?? 0,
    }),
  ),

  // Bags: colour + design. Olive is not made in the studded design.
  p02: build(
    "p02",
    "URB-CB",
    [
      {
        key: "colour",
        label: "Colour",
        display: "swatches",
        options: [
          colours.black,
          { value: "tan", label: "Tan", swatch: "#b08968" },
          { value: "olive", label: "Olive", swatch: "#556b2f" },
        ],
      },
      {
        key: "design",
        label: "Design",
        display: "buttons",
        options: [
          { value: "plain", label: "Plain" },
          { value: "quilted", label: "Quilted" },
          { value: "studded", label: "Studded" },
        ],
      },
    ],
    (o) => {
      if (o.colour === "olive" && o.design === "studded") return null;
      const offers: Record<string, Omit<Offer, "stock">> = {
        plain: { price: 6500, oldPrice: 8000 },
        quilted: { price: 7500, oldPrice: 9000 },
        studded: { price: 8200, oldPrice: 9800 },
      };
      const offer = offers[o.design];
      if (!offer) return null;
      return {
        ...offer,
        stock: o.colour === "tan" && o.design === "plain" ? 3 : 6,
      };
    },
  ),

  // Storage cards + colour swatches. Gold exists only in 128GB, black 256GB is sold out.
  p03: build(
    "p03",
    "ZEN-PH",
    [
      {
        key: "storage",
        label: "Storage",
        display: "cards",
        options: [
          { value: "64gb", label: "64GB", hint: "4GB RAM" },
          { value: "128gb", label: "128GB", hint: "6GB RAM" },
          { value: "256gb", label: "256GB", hint: "8GB RAM" },
        ],
      },
      {
        key: "colour",
        label: "Colour",
        display: "swatches",
        options: [
          {
            value: "black",
            label: "Midnight Black",
            swatch: "#111827",
            image: pic("p03-black"),
          },
          {
            value: "blue",
            label: "Ocean Blue",
            swatch: "#1d4ed8",
            image: pic("p03-blue"),
          },
          {
            value: "gold",
            label: "Gold",
            swatch: "#c9a24b",
            image: pic("p03-gold"),
          },
        ],
      },
    ],
    (o) => {
      if (o.colour === "gold" && o.storage !== "128gb") return null;
      const price =
        { "64gb": 78000, "128gb": 92000, "256gb": 118000 }[o.storage] ?? 0;
      const stockByCombination: Record<string, number> = {
        "black-64gb": 7,
        "black-128gb": 5,
        "black-256gb": 0,
        "blue-64gb": 4,
        "blue-128gb": 3,
        "blue-256gb": 2,
        "gold-128gb": 1,
      };
      const stock =
        stockByCombination[`${o.colour}-${o.storage}`] ?? 0;
      return { price, stock };
    },
  ),

  // Price depends on the size. Size 44 is sold out. Grey is only made in 41 to 43,
  // and grey has no picture of its own (selecting it must not change the picture).
  p04: build(
    "p04",
    "STR-SN",
    [
      {
        key: "size",
        label: "Size",
        display: "buttons",
        options: ["40", "41", "42", "43", "44"].map((s) => ({
          value: s,
          label: s,
        })),
      },
      {
        key: "colour",
        label: "Colour",
        display: "swatches",
        options: [
          { ...colours.black, swatch: "#111111", image: pic("p04-black") },
          { ...colours.white, image: pic("p04-white") },
          { value: "grey", label: "Grey", swatch: "#9ca3af" },
        ],
      },
    ],
    (o) => {
      if (o.colour === "grey" && (o.size === "40" || o.size === "44"))
        return null;
      const big = o.size === "42" || o.size === "43" || o.size === "44";
      const stockByCombination: Record<string, number> = {
        "black-40": 6,
        "black-41": 5,
        "black-42": 4,
        "black-43": 3,
        "black-44": 0,
        "white-40": 5,
        "white-41": 4,
        "white-42": 3,
        "white-43": 0,
        "white-44": 0,
        "grey-41": 3,
        "grey-42": 2,
        "grey-43": 2,
      };
      const stock = stockByCombination[`${o.colour}-${o.size}`] ?? 0;
      return big
        ? { price: 24500, oldPrice: 29500, stock }
        : { price: 22000, oldPrice: 27500, stock };
    },
  ),

  // RAM + storage. 16GB with 256GB is not made.
  p08: build(
    "p08",
    "ZEN-LT",
    [
      {
        key: "ram",
        label: "RAM",
        display: "buttons",
        options: [
          { value: "8gb", label: "8GB" },
          { value: "16gb", label: "16GB" },
        ],
      },
      {
        key: "storage",
        label: "Storage",
        display: "cards",
        options: [
          { value: "256gb", label: "256GB", hint: "SSD" },
          { value: "512gb", label: "512GB", hint: "SSD" },
        ],
      },
    ],
    (o) => {
      const key = `${o.ram}-${o.storage}`;
      if (key === "16gb-256gb") return null;
      return (
        {
          "8gb-256gb": { price: 285000, stock: 4 },
          "8gb-512gb": { price: 310000, stock: 2 },
          "16gb-512gb": { price: 345000, stock: 3 },
        } as Record<string, Offer>
      )[key];
    },
  ),

  // Clothing: size + colour. XS only in black and white. XXL is sold out in most colours.
  p09: build(
    "p09",
    "THR-TE",
    [
      {
        key: "size",
        label: "Size",
        display: "buttons",
        options: ["XS", "S", "M", "L", "XL", "XXL"].map((s) => ({
          value: s,
          label: s,
        })),
      },
      {
        key: "colour",
        label: "Colour",
        display: "swatches",
        options: [
          colours.white,
          colours.black,
          { value: "olive", label: "Olive", swatch: "#556b2f" },
          { value: "sand", label: "Sand", swatch: "#d8c3a5" },
        ],
      },
    ],
    (o) => {
      if (o.size === "XS" && (o.colour === "olive" || o.colour === "sand"))
        return null;
      const base = { XS: 4, S: 12, M: 18, L: 14, XL: 8, XXL: 0 }[o.size] ?? 0;
      const stock =
        o.size === "XXL"
          ? o.colour === "white" || o.colour === "black"
            ? 3
            : 0
          : base;
      return o.size === "XXL"
        ? { price: 9000, oldPrice: 10500, stock }
        : { price: 8500, oldPrice: 10000, stock };
    },
  ),

  // Clothing with three variations. Material is a dropdown and changes the price.
  p10: build(
    "p10",
    "THR-HD",
    [
      {
        key: "size",
        label: "Size",
        display: "buttons",
        options: ["S", "M", "L", "XL"].map((s) => ({ value: s, label: s })),
      },
      {
        key: "colour",
        label: "Colour",
        display: "swatches",
        options: [
          { value: "charcoal", label: "Charcoal", swatch: "#374151" },
          { value: "cream", label: "Cream", swatch: "#f3ebdd" },
          { value: "forest", label: "Forest Green", swatch: "#14532d" },
        ],
      },
      {
        key: "material",
        label: "Material",
        display: "dropdown",
        options: [
          { value: "cotton-blend", label: "Cotton blend" },
          { value: "fleece", label: "Fleece-lined" },
        ],
      },
    ],
    (o) => {
      if (o.material === "fleece" && o.colour === "cream") return null;
      const fleece = o.material === "fleece";
      const stock = o.size === "XL" ? 2 : o.size === "S" ? 4 : 6;
      return {
        price: fleece ? 18500 : 16000,
        stock: fleece && o.size === "S" ? 0 : stock,
      };
    },
  ),

  // Accessories: size + colour
  p16: build(
    "p16",
    "GLM-BR",
    [
      {
        key: "size",
        label: "Size",
        display: "buttons",
        options: [
          { value: "s", label: "Small" },
          { value: "m", label: "Medium" },
          { value: "l", label: "Large" },
        ],
      },
      {
        key: "colour",
        label: "Colour",
        display: "swatches",
        options: [
          { value: "silver", label: "Silver", swatch: "#c0c0c0" },
          { value: "gold", label: "Gold", swatch: "#d4af37" },
          colours.black,
        ],
      },
    ],
    (o) => ({
      price: o.size === "l" ? 4200 : 3800,
      stock: o.colour === "black" && o.size === "s" ? 0 : 12,
    }),
  ),

  // One variation: volume
  p17: build(
    "p17",
    "DEW-SR",
    [
      {
        key: "volume",
        label: "Volume",
        display: "buttons",
        options: [
          { value: "15ml", label: "15ml" },
          { value: "30ml", label: "30ml" },
          { value: "50ml", label: "50ml" },
        ],
      },
    ],
    (o) =>
      (
        ({
          "15ml": { price: 3900, oldPrice: 4800, stock: 2 },
          "30ml": { price: 6200, oldPrice: 7500, stock: 9 },
          "50ml": { price: 9400, oldPrice: 11500, stock: 4 },
        }) as Record<string, Offer>
      )[o.volume],
  ),

  // Beauty: shade + volume. The lightest shade only comes in 30ml, the deepest 50ml is sold out.
  p25: build(
    "p25",
    "DEW-FD",
    [
      {
        key: "shade",
        label: "Shade",
        display: "swatches",
        options: [
          { value: "fair", label: "Fair", swatch: "#f1d3b8" },
          { value: "light", label: "Light", swatch: "#e8c39e" },
          { value: "medium", label: "Medium", swatch: "#c99a6e" },
          { value: "tan", label: "Tan", swatch: "#a9744a" },
          { value: "deep", label: "Deep", swatch: "#6b4429" },
        ],
      },
      {
        key: "volume",
        label: "Volume",
        display: "buttons",
        options: [
          { value: "30ml", label: "30ml" },
          { value: "50ml", label: "50ml" },
        ],
      },
    ],
    (o) => {
      if (o.shade === "fair" && o.volume === "50ml") return null;
      const large = o.volume === "50ml";
      return {
        price: large ? 11500 : 7800,
        stock: o.shade === "deep" && large ? 0 : 6,
      };
    },
  ),

  // Groceries: weight, with the price per kilo as a hint
  p26: build(
    "p26",
    "FPL-RC",
    [
      {
        key: "weight",
        label: "Weight",
        display: "cards",
        options: [
          { value: "5kg", label: "5kg", hint: "₦1,960 per kg" },
          { value: "10kg", label: "10kg", hint: "₦1,890 per kg" },
          { value: "25kg", label: "25kg", hint: "₦1,780 per kg" },
        ],
      },
    ],
    (o) =>
      (
        ({
          "5kg": { price: 9800, stock: 18 },
          "10kg": { price: 18900, stock: 14 },
          "25kg": { price: 44500, oldPrice: 47000, stock: 8 },
        }) as Record<string, Offer>
      )[o.weight],
  ),

  // Furniture: dimensions + material + colour. Solid pine only in the two bigger sizes,
  // white only in engineered wood.
  p27: build(
    "p27",
    "OAK-DK",
    [
      {
        key: "size",
        label: "Dimensions",
        display: "cards",
        options: [
          { value: "100x50", label: "100 × 50 cm", hint: "Compact" },
          { value: "120x60", label: "120 × 60 cm", hint: "Standard" },
          { value: "140x70", label: "140 × 70 cm", hint: "Large" },
        ],
      },
      {
        key: "material",
        label: "Material",
        display: "dropdown",
        options: [
          { value: "engineered", label: "Engineered wood" },
          { value: "pine", label: "Solid pine" },
        ],
      },
      {
        key: "colour",
        label: "Colour",
        display: "swatches",
        options: [
          { value: "walnut", label: "Walnut", swatch: "#6b4a2e" },
          { value: "oak", label: "Oak", swatch: "#c9a36b" },
          { value: "white", label: "White", swatch: "#f2f2f2" },
        ],
      },
    ],
    (o) => {
      const pine = o.material === "pine";
      if (pine && o.size === "100x50") return null;
      if (pine && o.colour === "white") return null;
      const base =
        { "100x50": 38000, "120x60": 46000, "140x70": 55000 }[o.size] ?? 0;
      const stock = o.size === "140x70" ? 2 : 5;
      return {
        price: pine ? base + 22000 : base,
        stock: pine && o.size === "120x60" && o.colour === "oak" ? 0 : stock,
      };
    },
  ),
};

if (import.meta.env?.DEV) {
  for (const [id, config] of Object.entries(CONFIGS)) {
    for (const problem of validateVariationConfig(id, config)) {
      console.error(`[variations] ${problem}`);
    }
  }
}

/** Variation data of a product, or undefined when it has no options to choose. */
export function getVariationConfig(
  productId: string,
): VariationConfig | undefined {
  return CONFIGS[productId];
}
