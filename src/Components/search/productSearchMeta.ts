// Search-only details (brand, tags, listing date), kept apart from products.ts on purpose,
// the same way productExtras.ts is. ALL OF THIS IS SAMPLE DATA for building and testing search.
// The brand names are made up. Real data comes from the backend later: when the API returns
// brand, tags and addedOn on each product, delete this file. search/catalog.ts is the only reader.
import type { Product } from "../../types/product";

type SearchMeta = Pick<Product, "brand" | "tags" | "addedOn">;

export const searchMeta: Record<string, SearchMeta> = {
  p01: { brand: "Campus Gear", tags: ["backpack", "school bag", "laptop bag", "student"], addedOn: "2026-09-02" },
  p02: { brand: "Urbanly", tags: ["handbag", "purse", "small bag", "ladies"], addedOn: "2026-10-18" },
  p03: { brand: "Tecnova", tags: ["smartphone", "mobile", "android", "cellphone"], addedOn: "2026-08-21" },
  p04: { brand: "Stridewell", tags: ["trainers", "shoes", "footwear", "casual"], addedOn: "2026-09-27" },
  p05: { brand: "Hourly", tags: ["wristwatch", "analog", "timepiece"], addedOn: "2026-07-30" },
  p06: { brand: "Soundly", tags: ["earphones", "bluetooth", "wireless", "tws"], addedOn: "2026-10-05" },
  p07: { brand: "Soundly", tags: ["headset", "bluetooth", "over-ear", "anc"], addedOn: "2026-11-10" },
  p08: { brand: "Tecnova", tags: ["notebook", "computer", "student laptop", "14 inch"], addedOn: "2026-11-02" },
  p09: { brand: "Threadly", tags: ["t-shirt", "tshirt", "shirt", "cotton", "top"], addedOn: "2026-09-14" },
  p10: { brand: "Threadly", tags: ["sweatshirt", "jumper", "hooded"], addedOn: "2026-11-15" },
  p11: { brand: "Voltix", tags: ["powerbank", "portable charger", "charging", "usb"], addedOn: "2026-08-09" },
  p12: { brand: "Soundly", tags: ["wireless speaker", "portable", "music", "bluetooth"], addedOn: "2026-10-26" },
  p13: { brand: "Playra", tags: ["gamepad", "joystick", "console", "pc"], addedOn: "2026-11-20" },
  p14: { brand: "Lenzo", tags: ["camera", "waterproof", "video", "sports cam"], addedOn: "2026-07-12" },
  p15: { brand: "Clearview", tags: ["eyeglasses", "spectacles", "computer glasses"], addedOn: "2026-10-01" },
  p16: { brand: "Auralux", tags: ["jewellery", "steel", "wristband"], addedOn: "2026-09-08" },
  p17: { brand: "Glowva", tags: ["skincare", "face", "vitamin c"], addedOn: "2026-11-24" },
  p18: { brand: "Homeo", tags: ["water boiler", "hot water", "appliance"], addedOn: "2026-08-30" },
  p19: { brand: "Brightly", tags: ["light", "study lamp", "rechargeable"], addedOn: "2026-10-12" },
  p20: { brand: "Voltix", tags: ["cooling", "mini fan", "usb"], addedOn: "2026-06-25" },
  p21: { brand: "Homeo", tags: ["bedding", "sheets", "pillowcase"], addedOn: "2026-09-20" },
  p22: { brand: "Pagewise", tags: ["book", "coding", "textbook"], addedOn: "2026-10-09" },
  p23: { brand: "Pagewise", tags: ["exercise book", "jotter", "stationery", "school"], addedOn: "2026-08-15" },
  p24: { brand: "Fitco", tags: ["workout", "exercise", "gym"], addedOn: "2026-11-05" },
};
