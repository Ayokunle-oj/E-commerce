import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import type { CartLine } from "../types/cart";
import type { Product } from "../types/product";
import { useAuth } from "../auth/authContext";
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
  | { type: "add"; product: Product }
  | { type: "setQty"; id: string; quantity: number }
  | { type: "remove"; id: string }
  | { type: "delete"; id: string }
  | { type: "wishlist"; id: string }
  | { type: "unwishlist"; id: string }
  | { type: "toggleWishlist"; product: Product }
  | { type: "moveToCart"; id: string }
  | { type: "undo" }
  | { type: "dismissUndo" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "add": {
      const { product } = action;
      if (product.stock <= 0) return state;
      const existing = state.items.find((i) => i.id === product.id);
      if (existing) {
        return {
          ...state,
          last: null,
          items: state.items.map((i) =>
            i.id === product.id
              ? { ...i, quantity: Math.min(i.stock, i.quantity + 1) }
              : i,
          ),
        };
      }
      return {
        ...state,
        last: null,
        items: [
          ...state.items,
          { ...product, quantity: 1, addedBy: state.ownerId },
        ],
      };
    }

    case "setQty":
      return {
        ...state,
        last: null,
        items: state.items.map((i) =>
          i.id === action.id
            ? {
                ...i,
                quantity: Math.max(1, Math.min(i.stock, action.quantity)),
              }
            : i,
        ),
      };

    case "remove": {
      const index = state.items.findIndex((i) => i.id === action.id);
      if (index === -1) return state;
      const seq = state.seq + 1;
      return {
        ...state,
        seq,
        items: state.items.filter((i) => i.id !== action.id),
        last: { key: seq, kind: "removed", item: state.items[index], index },
      };
    }

    case "delete":
      return {
        ...state,
        last: null,
        items: state.items.filter((i) => i.id !== action.id),
      };

    case "wishlist": {
      const index = state.items.findIndex((i) => i.id === action.id);
      if (index === -1) return state;
      const item = state.items[index];
      const seq = state.seq + 1;
      return {
        ...state,
        seq,
        items: state.items.filter((i) => i.id !== action.id),
        wishlist: [item, ...state.wishlist.filter((w) => w.id !== item.id)],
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
      if (!product || product.stock <= 0) return state;
      const existing = state.items.find((i) => i.id === product.id);
      const items = existing
        ? state.items.map((i) =>
            i.id === product.id
              ? { ...i, quantity: Math.min(i.stock, i.quantity + 1) }
              : i,
          )
        : [...state.items, { ...product, quantity: 1, addedBy: state.ownerId }];
      return {
        ...state,
        items,
        wishlist: state.wishlist.filter((w) => w.id !== product.id),
        last: null,
      };
    }

    case "undo": {
      const { last } = state;
      if (!last) return state;
      // The product is already back in the cart: drop the undo, never add a second line
      if (state.items.some((i) => i.id === last.item.id)) {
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
    (product: Product) => send({ type: "add", product }),
    [send],
  );
  const setQuantity = useCallback(
    (id: string, quantity: number) =>
      send({ type: "setQty", id, quantity }),
    [send],
  );
  const removeItem = useCallback(
    (id: string) => send({ type: "remove", id }),
    [send],
  );
  const deleteItem = useCallback(
    (id: string) => send({ type: "delete", id }),
    [send],
  );
  const moveToWishlist = useCallback(
    (id: string) => send({ type: "wishlist", id }),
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
  const undo = useCallback(() => send({ type: "undo" }), [send]);
  const dismissUndo = useCallback(
    () => send({ type: "dismissUndo" }),
    [send],
  );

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
      removeFromWishlist,
      toggleWishlist,
      moveToCart,
      undo,
      dismissUndo,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
