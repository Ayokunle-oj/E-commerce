// The list of files in public/images/products is read by vite.config.ts.
// Restart `npm run dev` after adding or renaming pictures.
declare const __PRODUCT_IMAGES__: string[];

const EXTENSIONS = ["jpg", "jpeg", "png", "webp", "svg"];

/** Path of a picture by name without extension, e.g. "p01" or "variants/p01-black". A photo wins over the .svg sample. */
export function productImage(name: string) {
  const found = EXTENSIONS.map((ext) =>
    __PRODUCT_IMAGES__.find((file) => file.toLowerCase() === `${name}.${ext}`.toLowerCase()),
  ).find(Boolean);
  return `/images/products/${found ?? `${name}.svg`}`;
}
