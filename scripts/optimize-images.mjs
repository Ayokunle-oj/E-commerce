// Shrinks product photos so they load fast. Originals are kept in images-original/.
// Run: npm i -D sharp   then   node scripts/optimize-images.mjs
import { copyFile, mkdir, readdir, stat, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const source = "public/images/products";
for (const name of await readdir(source, { recursive: true })) {
  const ext = path.extname(name).toLowerCase();
  if (![".jpg", ".jpeg", ".png", ".webp"].includes(ext)) continue;
  const file = path.join(source, name);
  const backup = path.join("images-original", name);
  if (!existsSync(backup)) {
    await mkdir(path.dirname(backup), { recursive: true });
    await copyFile(file, backup);
  }
  let image = sharp(backup).rotate().resize({ width: 800, withoutEnlargement: true });
  if (ext === ".png") image = image.png({ palette: true });
  else if (ext === ".webp") image = image.webp({ quality: 78 });
  else image = image.jpeg({ quality: 78, mozjpeg: true });
  const output = await image.toBuffer();
  const before = (await stat(file)).size;
  if (output.length < before) await writeFile(file, output);
  console.log(name, `${Math.round(before / 1024)} KB -> ${Math.round(Math.min(before, output.length) / 1024)} KB`);
}
