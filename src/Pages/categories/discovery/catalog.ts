import { products } from "../../../Components/products/products";
import { getCatalog } from "../../../Components/search/catalog";
import type { Product } from "../../../types/product";

// Presentation grouping only. A category appears once a real product uses it.
const GROUPS = [
  { name: "Style", note: "Wear it and carry it", categories: ["Fashion", "Shoes", "Bags", "Watches", "Jewelry", "Eyewear"] },
  { name: "Tech", note: "Phones, sound and play", categories: ["Phones", "Laptops", "Earbuds", "Speakers", "Chargers", "Cameras", "Gaming"] },
  { name: "Room", note: "Make your space work", categories: ["Bedding", "Furniture", "Kitchen", "Lighting", "Fans"] },
  { name: "Care and fitness", note: "Look after yourself", categories: ["Beauty", "Fitness"] },
  { name: "Study and pantry", note: "Class and cravings", categories: ["Books", "Stationery", "Groceries"] },
];

// Curated edits. Swap for backend collections when they exist.
export const EDITS = [
  { key: "wardrobe", title: "The everyday wardrobe", text: "Pieces you can wear to class and after.", categories: ["Fashion", "Shoes", "Bags", "Eyewear"] },
  { key: "study", title: "The study desk", text: "For long reading nights and deadlines.", categories: ["Laptops", "Books", "Stationery", "Lighting"] },
  { key: "room", title: "The room refresh", text: "Sleep, cook and stay cool.", categories: ["Bedding", "Furniture", "Kitchen", "Fans"] },
  { key: "self", title: "Time for yourself", text: "Skincare and staying active.", categories: ["Beauty", "Fitness"] },
];

export const inCategories = (names: string[]): Product[] =>
  products
    .filter((p) => p.category !== undefined && names.includes(p.category))
    // real photos lead, so tiles don't open on an .svg placeholder
    .sort((a, b) => Number(a.image.endsWith(".svg")) - Number(b.image.endsWith(".svg")));

export const categories = [...new Set(products.flatMap((p) => p.category ?? []))].sort();

const known = GROUPS.flatMap((g) => g.categories);
export const departments = [
  ...GROUPS,
  { name: "More", note: "Everything else", categories: categories.filter((c) => !known.includes(c)) },
]
  .map((g) => ({ ...g, categories: g.categories.filter((c) => categories.includes(c)) }))
  .filter((g) => g.categories.length > 0);

// Brands come from the search catalogue, so every tile matches what /search?brand= returns.
export const brands = [...new Set(getCatalog().flatMap((p) => p.brand ?? []))]
  .sort()
  .map((name) => ({ name, items: getCatalog().filter((p) => p.brand === name) }));

export const categoryUrl = (c: string) => `/categories?cat=${encodeURIComponent(c)}`;
