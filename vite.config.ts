import { readdirSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  // The picture files that exist, so the app can use .jpg or .svg, whichever is there
  define: {
    __PRODUCT_IMAGES__: JSON.stringify(
      readdirSync("public/images/products", {
        recursive: true,
        encoding: "utf8",
      }).map((file) => file.replaceAll("\\", "/")),
    ),
  },
  plugins: [react()],
});
