// ═════════════════════════════════════════════════════════════════════════════
// DEMO SERVER. A pretend backend that lives in the browser. THIS IS THE ONLY FILE WITH DEMO DATA.
//
// What it does: keeps accounts, profiles, addresses, carts and wishlists in localStorage, answers
// the same questions a real API will (sign in, save profile, add address, load cart...), and waits
// a moment before answering so loading states can be seen.
//
// Not secure, not shared: the data exists only in this browser. Never ship it to customers.
//
// DEMO LOGIN (created the first time the app runs):  demo@fimba.test  /  demo-password-2026
// Any account you create on the sign-up page is also kept here, with an empty cart.
//
// BROWSER CONSOLE (dev server only):
//   demoServer.reset()       wipe everything and start again from the seed data
//   demoServer.failNext(2)   make the next 2 requests fail, to test error messages
//
// TO CONNECT THE REAL BACKEND: keep the function names and the shapes they take and return,
// and replace each body with a request to the API. Nothing outside this file needs to change,
// except that the functions marked "sync" below will become async (they only read), so
// their callers will need a loading state.
// ═════════════════════════════════════════════════════════════════════════════
import { products } from "../Components/products/products";
import type { Product } from "../types/product";
import { makeCartLine, type CartLine } from "../types/cart";
import { getVariationConfig } from "../data/productVariations";
import { toCartVariant } from "../data/variantUtils";
import type { AuthUser, SignInValues, SignUpValues } from "../auth/authContext";
import type {
  CodePurpose,
  CodeTarget,
  SendCodeResult,
  VerifyCodeResult,
} from "../auth/codeService";
import { normalizePhone } from "../Pages/login/authValidation";
import type {
  Address,
  AddressValues,
  Profile,
  ProfileValues,
} from "../Pages/profile/AccountContext";

export const DEMO_LOGIN = { email: "demo@fimba.test", password: "demo-password-2026" };

const LATENCY_MS = 450; // how long each pretend request takes
const DB_KEY = "fimba.demo.db";
const SESSION_KEY = "fimba.demo.session";
const DB_VERSION = 1;

// ── Seed data: what the demo account starts with ─────────────────────────────
const DEMO_USER_ID = "user_demo";
const SEED_PROFILE = {
  fullName: "David Adeyemi",
  email: DEMO_LOGIN.email,
  phone: "+2348031234567",
  createdAt: "2026-03-12",
};
const SEED_ADDRESSES: Address[] = [
  {
    id: "addr-seed-1",
    label: "Home",
    fullName: "David Adeyemi",
    phone: "+2348031234567",
    state: "Oyo",
    city: "Ibadan",
    area: "Bodija",
    street: "14 Oluyole Crescent, off Ring Road",
    extra: "Block B, Flat 3",
    instructions: "Call when you reach the gate. The security man will let you in.",
    isDefault: true,
  },
  {
    id: "addr-seed-2",
    label: "Work",
    fullName: "David Adeyemi",
    phone: "+2348031234567",
    state: "Lagos",
    city: "Ikeja",
    area: "Allen Avenue",
    street: "27 Allen Avenue",
    extra: "3rd floor, Suite 12",
    instructions: "",
    isDefault: false,
  },
];
const SEED_CART: StoredCart = {
  lines: [
    { productId: "p01", quantity: 1, addedBy: DEMO_USER_ID },
    { productId: "p06", quantity: 2, addedBy: DEMO_USER_ID },
    { productId: "p07", quantity: 1, addedBy: DEMO_USER_ID },
    { productId: "p19", quantity: 1, addedBy: DEMO_USER_ID },
  ],
  wishlist: ["p12", "p24"],
};

// ── How the data is stored (this is the shape the real database will have) ───
interface StoredAccount extends AuthUser {
  salt: string;
  passwordHash: string;
}
interface StoredCart {
  lines: { productId: string; variantId?: string; quantity: number; addedBy: string }[];
  wishlist: string[]; // product ids
}
interface Db {
  version: number;
  accounts: StoredAccount[];
  addresses: Record<string, Address[]>; // by user id
  carts: Record<string, StoredCart>; // by user id
}

type ServiceResult =
  | { ok: true; user: AuthUser | null; needsVerification?: boolean }
  | { ok: false; message: string };

// ── One-time codes ───────────────────────────────────────────────────────────
// Kept in memory only (a page refresh forgets them), like a real server's short-lived store.
const CODE_TTL_MS = 5 * 60_000; // a code works for 5 minutes
const CODE_RESEND_MS = 30_000; // and a new one can be asked for every 30 seconds
const CODE_MAX_TRIES = 5; // wrong guesses before the code is thrown away
const TOKEN_TTL_MS = 10 * 60_000; // time to finish after the code was accepted

/**
 * DEMO ONLY: hand the code back to the page so it can fill the boxes by itself, as the phone's
 * autofill would. A real server returns nothing here. Set this to false to see it without.
 */
const DEMO_RETURNS_CODE = true;

const CODE_NETWORK_ERROR = "We couldn't connect right now. Check your internet connection and try again.";

interface PendingCode {
  code: string | null; // null: the account does not exist, so nothing was "sent" (see sendCode)
  expires: number;
  tries: number;
  sentAt: number;
}
interface VerifiedToken {
  purpose: CodePurpose;
  target: string;
  expires: number;
}
const pendingCodes = new Map<string, PendingCode>();
const verifiedTokens = new Map<string, VerifiedToken>();

// Six digits, picked without bias.
function newCode(): string {
  const buf = new Uint32Array(1);
  let n: number;
  do {
    crypto.getRandomValues(buf);
    n = buf[0];
  } while (n >= 4_000_000_000);
  return String(n % 1_000_000).padStart(6, "0");
}

// One token, one use. Returns who it was issued for, or null if it is wrong, used or old.
function takeToken(token: string, purpose: CodePurpose): VerifiedToken | null {
  const found = verifiedTokens.get(token);
  verifiedTokens.delete(token);
  if (!found || found.purpose !== purpose || Date.now() > found.expires) return null;
  return found;
}

// ── Small helpers ────────────────────────────────────────────────────────────
const STORAGE_BLOCKED =
  "Your browser is blocking storage, so we can't keep you signed in. Turn off private browsing or allow site data and try again.";

const wait = (ms = LATENCY_MS) => new Promise<void>((resolve) => setTimeout(resolve, ms));

let failures = 0;
async function request(ms = LATENCY_MS) {
  await wait(ms);
  if (failures > 0) {
    failures -= 1;
    throw new Error("Demo server: simulated network failure.");
  }
}

const randomHex = (bytes: number) =>
  Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");

// SHA-256 where the browser allows it. Plain http (for example opening the dev server on a
// phone by IP address) has no crypto.subtle, so a weak fallback is used. Demo only.
async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  if (globalThis.crypto?.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  let h = 5381;
  for (const byte of data) h = ((h * 33) ^ byte) >>> 0;
  return `weak-${h.toString(16)}`;
}

function readDb(): Db | null {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return null;
    const db = JSON.parse(raw) as Db;
    return db.version === DB_VERSION ? db : null;
  } catch {
    return null;
  }
}

function writeDb(db: Db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    throw new Error("Your browser's storage is full or blocked, so the change could not be saved.");
  }
}

/** The database, created from the seed data on first use. */
async function openDb(): Promise<Db> {
  const existing = readDb();
  if (existing) return existing;
  const salt = randomHex(16);
  const db: Db = {
    version: DB_VERSION,
    accounts: [
      {
        id: DEMO_USER_ID,
        ...SEED_PROFILE,
        avatarUrl: null,
        salt,
        passwordHash: await hashPassword(DEMO_LOGIN.password, salt),
      },
    ],
    addresses: { [DEMO_USER_ID]: SEED_ADDRESSES },
    carts: { [DEMO_USER_ID]: SEED_CART },
  };
  writeDb(db);
  return db;
}

const accountFor = (db: Db, target: string) =>
  db.accounts.find((a) => a.email === target || (a.phone && normalizePhone(a.phone) === target));

function toUser(account: StoredAccount): AuthUser {
  const { id, fullName, email, phone, avatarUrl, createdAt } = account;
  return { id, fullName, email, phone, avatarUrl, createdAt };
}

const toProfile = ({ fullName, email, phone, avatarUrl, createdAt }: StoredAccount): Profile => ({
  fullName,
  email,
  phone,
  avatarUrl,
  createdAt,
});

function findAccount(db: Db, userId: string): StoredAccount {
  const account = db.accounts.find((a) => a.id === userId);
  if (!account) throw new Error("Demo server: no such account.");
  return account;
}

function setSession(id: string, remember: boolean) {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, id);
}

// A photo becomes a small square JPEG (256 px), so it is light enough to store and survives a refresh.
async function toAvatarDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const size = 256;
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not process that image.");
  ctx.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    size,
    size,
  );
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}

const newAddressId = () => `addr-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// ── The server ───────────────────────────────────────────────────────────────
export const demoServer = {
  // ── Sign in ────────────────────────────────────────────────────────────────
  /** (sync) Who was already signed in when the page loaded. */
  restoreSession(): AuthUser | null {
    try {
      const id = sessionStorage.getItem(SESSION_KEY) ?? localStorage.getItem(SESSION_KEY);
      const account = id ? readDb()?.accounts.find((a) => a.id === id) : undefined;
      return account ? toUser(account) : null;
    } catch {
      return null;
    }
  },

  async signIn({ email, password, remember }: SignInValues): Promise<ServiceResult> {
    try {
      await request();
      const db = await openDb();
      const account = db.accounts.find((a) => a.email === email);
      // One message for "no such email" and "wrong password", so it does not reveal which emails exist.
      const wrong: ServiceResult = { ok: false, message: "Email or password is incorrect." };
      if (!account) return wrong;
      if ((await hashPassword(password, account.salt)) !== account.passwordHash) return wrong;
      setSession(account.id, remember);
      return { ok: true, user: toUser(account) };
    } catch {
      return { ok: false, message: STORAGE_BLOCKED };
    }
  },

  // ── One-time codes (sign up, log in, reset password) ───────────────────────
  /**
   * Send a 6-digit code to the customer's email or phone. Nothing is really sent from here.
   * For log in and reset, the answer is the same whether or not the account exists, so the page
   * cannot be used to find out who is registered. Sign up must say if the address is taken.
   */
  async sendCode({ purpose, target }: CodeTarget): Promise<SendCodeResult> {
    try {
      await request();
      const db = await openDb();
      const key = `${purpose}:${target}`;
      const now = Date.now();
      const previous = pendingCodes.get(key);
      if (previous && now - previous.sentAt < CODE_RESEND_MS) {
        const wait = Math.ceil((CODE_RESEND_MS - (now - previous.sentAt)) / 1000);
        return { ok: false, message: `Please wait ${wait} seconds before asking for another code.` };
      }
      const account = accountFor(db, target);
      if (purpose === "signup" && account) {
        return { ok: false, message: "An account with this email or phone number already exists. Try logging in instead." };
      }
      const real = purpose === "signup" || account !== undefined;
      const code = real ? newCode() : null;
      pendingCodes.set(key, { code, expires: now + CODE_TTL_MS, tries: 0, sentAt: now });
      return {
        ok: true,
        cooldownSec: CODE_RESEND_MS / 1000,
        demoCode: DEMO_RETURNS_CODE && code ? code : undefined,
      };
    } catch {
      return { ok: false, message: CODE_NETWORK_ERROR };
    }
  },

  /** Check the code. If it is right, returns a one-use token to finish the sign up, log in or reset. */
  async verifyCode({ purpose, target, code }: Pick<CodeTarget, "purpose" | "target"> & { code: string }): Promise<VerifyCodeResult> {
    try {
      await request();
      const key = `${purpose}:${target}`;
      const pending = pendingCodes.get(key);
      const wrong = { ok: false as const, message: "That code isn't right, or it has expired. Check it and try again." };
      if (!pending || pending.code === null || Date.now() > pending.expires) return wrong;
      pending.tries += 1;
      if (pending.code !== code) {
        if (pending.tries >= CODE_MAX_TRIES) {
          pendingCodes.delete(key);
          return { ok: false, message: "Too many wrong tries. Ask for a new code." };
        }
        return wrong;
      }
      pendingCodes.delete(key);
      const token = randomHex(16);
      verifiedTokens.set(token, { purpose, target, expires: Date.now() + TOKEN_TTL_MS });
      return { ok: true, token };
    } catch {
      return { ok: false, message: CODE_NETWORK_ERROR };
    }
  },

  /** Log in with the token from a right code (no password). */
  async signInWithToken(token: string, remember: boolean): Promise<ServiceResult> {
    try {
      await request();
      const found = takeToken(token, "login");
      if (!found) return { ok: false, message: "Your code has expired. Please start again." };
      const db = await openDb();
      const account = accountFor(db, found.target);
      if (!account) return { ok: false, message: "Your code has expired. Please start again." };
      setSession(account.id, remember);
      return { ok: true, user: toUser(account) };
    } catch {
      return { ok: false, message: CODE_NETWORK_ERROR };
    }
  },

  /** Save a new password using the token from a right code, then log the customer in. */
  async resetPassword(token: string, newPassword: string): Promise<ServiceResult> {
    try {
      await request();
      const found = takeToken(token, "reset");
      if (!found) return { ok: false, message: "That took too long and the code expired. Please start again." };
      const db = await openDb();
      const account = accountFor(db, found.target);
      if (!account) return { ok: false, message: "That took too long and the code expired. Please start again." };
      const salt = randomHex(16);
      const updated: StoredAccount = { ...account, salt, passwordHash: await hashPassword(newPassword, salt) };
      writeDb({ ...db, accounts: db.accounts.map((a) => (a.id === account.id ? updated : a)) });
      setSession(updated.id, true);
      return { ok: true, user: toUser(updated) };
    } catch {
      return { ok: false, message: CODE_NETWORK_ERROR };
    }
  },

  async signUp({ fullName, email, phone, password, verifyToken }: SignUpValues): Promise<ServiceResult> {
    try {
      await request();
      // The customer must have entered a right code sent to this email or phone number.
      const verified = takeToken(verifyToken, "signup");
      if (!verified || (verified.target !== email && verified.target !== (phone ? normalizePhone(phone) : null))) {
        return { ok: false, message: "Your verification expired. Please start again." };
      }
      const db = await openDb();
      // Demo behaviour. With a real backend, show the same "check your email" result
      // whether or not the address already exists.
      if (db.accounts.some((a) => a.email === email)) {
        return { ok: false, message: "An account with this email already exists. Try logging in instead." };
      }
      const salt = randomHex(16);
      const account: StoredAccount = {
        id: `user-${randomHex(8)}`,
        fullName,
        email,
        phone: phone ?? null,
        avatarUrl: null,
        createdAt: new Date().toISOString().slice(0, 10),
        salt,
        passwordHash: await hashPassword(password, salt),
      };
      writeDb({
        ...db,
        accounts: [...db.accounts, account],
        addresses: { ...db.addresses, [account.id]: [] },
        carts: { ...db.carts, [account.id]: { lines: [], wishlist: [] } },
      });
      setSession(account.id, true);
      // The demo has no email step, so the new customer is signed in straight away.
      return { ok: true, user: toUser(account) };
    } catch {
      return { ok: false, message: STORAGE_BLOCKED };
    }
  },

  signOut() {
    try {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* nothing stored, nothing to clear */
    }
  },

  // ── Account: profile and addresses ─────────────────────────────────────────
  /** (sync) The customer's profile and address book. */
  getAccount(userId: string): { profile: Profile; addresses: Address[] } {
    const db = readDb();
    if (!db) throw new Error("Demo server: no data yet.");
    return { profile: toProfile(findAccount(db, userId)), addresses: db.addresses[userId] ?? [] };
  },

  async updateProfile(userId: string, values: ProfileValues): Promise<Profile> {
    await request();
    const db = await openDb();
    const account = findAccount(db, userId);
    if (db.accounts.some((a) => a.id !== userId && a.email === values.email)) {
      throw new Error("That email is already used by another account.");
    }
    const updated = { ...account, ...values };
    writeDb({ ...db, accounts: db.accounts.map((a) => (a.id === userId ? updated : a)) });
    return toProfile(updated);
  },

  /** Pass a photo, or null to remove it. */
  async saveAvatar(userId: string, file: File | null): Promise<Profile> {
    await request();
    const avatarUrl = file ? await toAvatarDataUrl(file) : null;
    const db = await openDb();
    const updated = { ...findAccount(db, userId), avatarUrl };
    writeDb({ ...db, accounts: db.accounts.map((a) => (a.id === userId ? updated : a)) });
    return toProfile(updated);
  },

  /** Adds an address, or updates the one with `id`. */
  async saveAddress(userId: string, values: AddressValues, id?: string): Promise<Address> {
    await request();
    const db = await openDb();
    const current = db.addresses[userId] ?? [];
    const existing = current.find((a) => a.id === id);
    // The first address is always the default, and a default cannot be un-set directly:
    // choose another address as the default instead.
    const isDefault = values.isDefault || current.length === 0 || Boolean(existing?.isDefault);
    const saved: Address = { ...values, id: id ?? newAddressId(), isDefault };
    const cleared = isDefault ? current.map((a) => ({ ...a, isDefault: false })) : current;
    // An edited address keeps its place; a new one goes to the end.
    const next = existing
      ? cleared.map((a) => (a.id === saved.id ? saved : a))
      : [...cleared, saved];
    writeDb({ ...db, addresses: { ...db.addresses, [userId]: next } });
    return saved;
  },

  async deleteAddress(userId: string, id: string): Promise<void> {
    await request();
    const db = await openDb();
    const remaining = (db.addresses[userId] ?? []).filter((a) => a.id !== id);
    // If the default was deleted, the first remaining address takes over.
    if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    writeDb({ ...db, addresses: { ...db.addresses, [userId]: remaining } });
  },

  async setDefaultAddress(userId: string, id: string): Promise<void> {
    await request(250);
    const db = await openDb();
    const next = (db.addresses[userId] ?? []).map((a) => ({ ...a, isDefault: a.id === id }));
    writeDb({ ...db, addresses: { ...db.addresses, [userId]: next } });
  },

  // ── Cart and wishlist ──────────────────────────────────────────────────────
  // Stored as product ids and quantities, and joined with the product list on the way out,
  // which is what the real API will do too.

  /** (sync) The customer's cart lines and wishlist. */
  loadCart(userId: string): { items: CartLine[]; wishlist: Product[] } {
    const stored = readDb()?.carts[userId];
    const byId = new Map(products.map((p) => [p.id, p]));
    const items = (stored?.lines ?? []).flatMap((line) => {
      const product = byId.get(line.productId);
      if (!product) return [];
      if (!line.variantId) {
        // A product with options needs an option; a plain line for it is left over from an old bug
        if (product.hasVariants) return [];
        return product.stock > 0
          ? [makeCartLine(product, line.quantity, line.addedBy)]
          : [];
      }
      // A variant line is rebuilt from the variant data. A variant that no longer exists is dropped.
      const config = getVariationConfig(product.id);
      const variant = config?.variants.find((v) => v.id === line.variantId);
      if (!config || !variant || variant.stock <= 0) return [];
      return [
        makeCartLine(product, line.quantity, line.addedBy, toCartVariant(config.variations, variant)),
      ];
    });
    const wishlist = (stored?.wishlist ?? []).flatMap((id) => {
      const product = byId.get(id);
      return product ? [product] : [];
    });
    return { items, wishlist };
  },

  /** (sync) Saves the cart after every change. */
  saveCart(userId: string, cart: { items: CartLine[]; wishlist: Product[] }) {
    const db = readDb();
    if (!db || !db.accounts.some((a) => a.id === userId)) return;
    try {
      writeDb({
        ...db,
        carts: {
          ...db.carts,
          [userId]: {
            lines: cart.items.map((i) => ({
              productId: i.id,
              variantId: i.variantId,
              quantity: i.quantity,
              addedBy: i.addedBy,
            })),
            wishlist: cart.wishlist.map((p) => p.id),
          },
        },
      });
    } catch {
      /* storage full: the cart still works for this visit */
    }
  },

  // ── Testing tools ──────────────────────────────────────────────────────────
  /** Wipes all demo data and signs everyone out. Reload the page afterwards. */
  reset() {
    localStorage.removeItem(DB_KEY);
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  },

  /** Makes the next `count` requests fail, to test the error messages. */
  failNext(count = 1) {
    failures = count;
  },
};

if (import.meta.env.DEV) {
  (globalThis as unknown as { demoServer: typeof demoServer }).demoServer = demoServer;
}
