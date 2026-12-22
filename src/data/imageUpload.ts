// Every picture a customer picks goes through sanitizeImage before it is used.
// This protects honest users and cleans files, but anyone can skip browser code and call
// the backend directly, so the server or storage rules MUST repeat these checks.

export class UploadError extends Error {}

const MAX_BYTES = 5 * 1024 * 1024; // each screen may set a lower limit of its own
const MAX_PIXELS = 40_000_000;
const MAX_SIDE = 1600;

const IMAGE_EXTENSION = /^(jpe?g|jfif|png|webp|gif)$/;
// A risky ending hidden before the real one, e.g. "shell.php.png" or ".htaccess.jpg"
const RISKY_PART =
  /^(php\d?|phtml|phar|aspx?|jspx?|cgi|pl|py|sh|bat|cmd|exe|dll|js|mjs|html?|svg|htaccess)$/;
// Program text that has no business inside a photo
const CODE_MARKERS =
  /<\?php|<\?=\s*\$|<script[\s>/]|<%@\s*page|__halt_compiler|#!\/(usr\/)?bin\//i;

/** The real type, read from the first bytes. The name and file.type can both lie. */
function realType(b: Uint8Array): string | null {
  const text = (from: number, to: number) =>
    String.fromCharCode(...b.subarray(from, to));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (text(0, 8) === "\x89PNG\r\n\x1a\n") return "image/png";
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return "image/webp";
  if (text(0, 6) === "GIF87a" || text(0, 6) === "GIF89a") return "image/gif";
  return null;
}

/** Throws UploadError for a bad file. Returns a new JPEG built from the pixels only. */
export async function sanitizeImage(file: File): Promise<File> {
  const parts = file.name.toLowerCase().split(".");
  const extension = parts.pop() ?? "";
  if (
    !IMAGE_EXTENSION.test(extension) ||
    parts.some((part) => RISKY_PART.test(part.trim()))
  ) {
    throw new UploadError("This file name is not allowed for a photo.");
  }
  if (file.size === 0 || file.size > MAX_BYTES) {
    throw new UploadError("The photo is empty or too large.");
  }

  const buffer = await file.arrayBuffer();
  if (!realType(new Uint8Array(buffer))) {
    throw new UploadError("This file is not really a picture.");
  }
  if (CODE_MARKERS.test(new TextDecoder("latin1").decode(buffer))) {
    throw new UploadError("This file has hidden code in it and was blocked.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new UploadError("This picture is damaged and cannot be opened.");
  }
  try {
    if (bitmap.width * bitmap.height > MAX_PIXELS) {
      throw new UploadError("This picture has too many pixels.");
    }
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new UploadError("Could not process that picture.");
    context.fillStyle = "#fff"; // JPEG has no transparency; without this it turns black
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85),
    );
    if (!blob) throw new UploadError("Could not process that picture.");
    // A fresh name, so nothing from the original name reaches the server
    return new File([blob], `photo-${crypto.randomUUID()}.jpg`, {
      type: "image/jpeg",
    });
  } finally {
    bitmap.close();
  }
}
