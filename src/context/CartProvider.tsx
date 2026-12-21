import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import {
  makeCartLine,
  makeLineId,
  type CartLine,
  type CartVariantInfo,
} from "../types/cart";
import type { Product } from "../types/product";
import { useAuth } from "../auth/authContext";
import { products } from "../Components/products/products";
import { demoServer } from "../demo/demoServer";
import {
  CartContext,
  type CartContextValue,
  type LastAction,
} from "./CartContext";

interface State {
  ownerId: string;
  items: CartLine[];
  wishlist: Product[];
  last: LastAction | null;
  seq: number;
}

type Action =
  | {
      type: "add";
      product: Product;
      variant?: CartVariantInfo;
      quantity: number;
    }
  | { type: "setQty"; lineId: string; quantity: number }
  | { type: "remove"; lineId: string }
  | { type: "delete"; lineId: string }
  | { type: "wishlist"; lineId: string }
  | { type: "unwishlist"; id: string }
  | { type: "toggleWishlist"; product: Product }
  | { type: "moveToCart"; id: string }
  | { type: "clear" }
  | { type: "undo" }
  | { type: "dismissUndo" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "add": {
      const { product, variant, quantity } = action;
      // A product with options is only added with an option chosen, never as a plain line
      if (product.hasVariants && !variant) return state;
      const lineId = makeLineId(product.id, variant?.id);
      const stock = variant ? variant.stock : product.stock;
      if (stock <= 0) return state;
      const existing = state.items.find((i) => i.lineId === lineId);
      if (existing) {
        return {
          ...state,
          last: null,
          items: state.items.map((i) =>
            i.lineId === lineId
              ? { ...i, quantity: Math.min(i.stock, i.quantity + quantity) }
              : i,
          ),
        };
      }
      return {
        ...state,
        last: null,
        items: [
          ...state.items,
          makeCartLine(product, quantity, state.ownerId, variant),
        ],
      };
    }

    case "setQty":
      return {
        ...state,
        last: null,
        items: state.items.map((i) =>
          i.lineId === action.lineId
            ? {
                ...i,
                quantity: Math.max(1, Math.min(i.stock, action.quantity)),
              }
            : i,
        ),
      };

    case "remove": {
      const index = state.items.findIndex((i) => i.lineId === action.lineId);
      if (index === -1) return state;
      const seq = state.seq + 1;
      return {
        ...state,
        seq,
        items: state.items.filter((i) => i.lineId !== action.lineId),
        last: { key: seq, kind: "removed", item: state.items[index], index },
      };
    }

    case "delete":
      return {
        ...state,
        last: null,
        items: state.items.filter((i) => i.lineId !== action.lineId),
      };

    case "wishlist": {
      const index = state.items.findIndex((i) => i.lineId === action.lineId);
      if (index === -1) return state;
      const item = state.items[index];
      // The wishlist keeps the plain product, not the variant that was in the cart
      const saved = products.find((p) => p.id === item.id) ?? item;
      const seq = state.seq + 1;
      return {
        ...state,
        seq,
        items: state.items.filter((i) => i.lineId !== action.lineId),
        wishlist: [saved, ...state.wishlist.filter((w) => w.id !== item.id)],
        last: { key: seq, kind: "wishlisted", item, index },
      };
    }

    case "unwishlist":
      return {
        ...state,
        wishlist: state.wishlist.filter((w) => w.id !== action.id),
      };

    case "toggleWishlist": {
      const { product } = action;
      const saved = state.wishlist.some((w) => w.id === product.id);
      return {
        ...state,
        wishlist: saved
          ? state.wishlist.filter((w) => w.id !== product.id)
          : [product, ...state.wishlist],
      };
    }

    case "moveToCart": {
      const product = state.wishlist.find((w) => w.id === action.id);
      if (!product || product.stock <= 0 || product.hasVariants) return state;
      const lineId = makeLineId(product.id);
      const existing = state.items.find((i) => i.lineId === lineId);
      const items = existing
        ? state.items.map((i) =>
            i.lineId === lineId
              ? { ...i, quantity: Math.min(i.stock, i.quantity + 1) }
              : i,
          )
        : [...state.items, makeCartLine(product, 1, state.ownerId)];
      return {
        ...state,
        items,
        wishlist: state.wishlist.filter((w) => w.id !== product.id),
        last: null,
      };
    }

    case "clear":
      return { ...state, items: [], last: null };

    case "undo": {
      const { last } = state;
      if (!last) return state;
      // The product is already back in the cart: drop the undo, never add a second line
      if (state.items.some((i) => i.lineId === last.item.lineId)) {
        return { ...state, last: null };
      }
      const items = [...state.items];
      items.splice(Math.min(last.index, items.length), 0, last.item);
      return {
        ...state,
        items,
        wishlist:
          last.kind === "wishlisted"
            ? state.wishlist.filter((w) => w.id !== last.item.id)
            : state.wishlist,
        last: null,
      };
    }

    case "dismissUndo":
      return state.last ? { ...state, last: null } : state;
  }
}

const init = (userId: string | null): State => {
  const saved = userId
    ? demoServer.loadCart(userId)
    : { items: [], wishlist: [] };
  return {
    ownerId: userId ?? "guest",
    items: saved.items,
    wishlist: saved.wishlist,
    last: null,
    seq: 0,
  };
};

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  return (
    <CartStateProvider key={userId ?? "guest"} userId={userId}>
      {children}
    </CartStateProvider>
  );
}

function CartStateProvider({
  children,
  userId,
}: {
  children: ReactNode;
  userId: string | null;
}) {
  const [state, dispatch] = useReducer(reducer, userId, init);

  useEffect(() => {
    if (userId) {
      demoServer.saveCart(userId, {
        items: state.items,
        wishlist: state.wishlist,
      });
    }
  }, [userId, state.items, state.wishlist]);

  const send = useCallback(
    (action: Action) => {
      if (userId) dispatch(action);
    },
    [userId],
  );

  const addToCart = useCallback(
    (
      product: Product,
      options?: { variant?: CartVariantInfo; quantity?: number },
    ) =>
      send({
        type: "add",
        product,
        variant: options?.variant,
        quantity: Math.max(1, Math.floor(options?.quantity ?? 1) || 1),
      }),
    [send],
  );
  const setQuantity = useCallback(
    (lineId: string, quantity: number) =>
      send({ type: "setQty", lineId, quantity }),
    [send],
  );
  const removeItem = useCallback(
    (lineId: string) => send({ type: "remove", lineId }),
    [send],
  );
  const deleteItem = useCallback(
    (lineId: string) => send({ type: "delete", lineId }),
    [send],
  );
  const moveToWishlist = useCallback(
    (lineId: string) => send({ type: "wishlist", lineId }),
    [send],
  );
  const removeFromWishlist = useCallback(
    (id: string) => send({ type: "unwishlist", id }),
    [send],
  );
  const toggleWishlist = useCallback(
    (product: Product) => send({ type: "toggleWishlist", product }),
    [send],
  );
  const moveToCart = useCallback(
    (id: string) => send({ type: "moveToCart", id }),
    [send],
  );
  const clearCart = useCallback(() => send({ type: "clear" }), [send]);
  const undo = useCallback(() => send({ type: "undo" }), [send]);
  const dismissUndo = useCallback(() => send({ type: "dismissUndo" }), [send]);

  const { items, wishlist, last } = state;

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      wishlist,
      last,
      itemCount: items.length, // distinct cart entries (not summed quantity)
      subtotal: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      addToCart,
      setQuantity,
      removeItem,
      deleteItem,
      moveToWishlist,
      clearCart,
      removeFromWishlist,
      toggleWishlist,
      moveToCart,
      undo,
      dismissUndo,
    }),
    [
      items,
      wishlist,
      last,
      addToCart,
      setQuantity,
      removeItem,
      deleteItem,
      moveToWishlist,
      clearCart,
      removeFromWishlist,
      toggleWishlist,
      moveToCart,
      undo,
      dismissUndo,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
