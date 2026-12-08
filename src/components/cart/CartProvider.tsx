"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { emptyCart, readCart, writeCart } from "@/lib/cart/storage";
import { createLineId, upsertLine, validateCart } from "@/lib/cart/validate";
import type { CartState, ValidatedCart } from "@/lib/cart/types";
import type { Product } from "@/lib/types/product";

type CartContextValue = {
  cart: CartState;
  validated: ValidatedCart;
  catalogue: Product[];
  itemCount: number;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (input: {
    productId: string;
    variantId?: string;
    quantity?: number;
    addonIds?: string[];
    bundleId?: string;
  }) => void;
  setQuantity: (lineId: string, quantity: number) => void;
  removeLine: (lineId: string) => void;
  setLineAddons: (lineId: string, addonIds: string[]) => void;
  clearCart: () => void;
  replaceCart: (next: CartState) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartState>(emptyCart);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [catalogue, setCatalogue] = useState<Product[]>([]);

  useEffect(() => {
    setCart(readCart());
    setHydrated(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === "blu.cart.v1") setCart(readCart());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/catalogue")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data.products)) setCatalogue(data.products);
      })
      .catch(() => {
        /* keep seed fallback */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeCart(cart);
  }, [cart, hydrated]);

  const validated = useMemo(() => validateCart(cart, catalogue), [cart, catalogue]);
  const itemCount = validated.lines.reduce((n, l) => n + l.quantity, 0);

  const addItem = useCallback(
    (input: {
      productId: string;
      variantId?: string;
      quantity?: number;
      addonIds?: string[];
      bundleId?: string;
    }) => {
      const quantity = Math.min(Math.max(input.quantity ?? 1, 1), 20);
      setCart((prev) =>
        upsertLine(prev, {
          productId: input.productId,
          variantId: input.variantId,
          bundleId: input.bundleId,
          quantity,
          // Add-ons are per unit of the main product (same qty as the line)
          addons: input.bundleId
            ? []
            : (input.addonIds ?? []).map((productId) => ({ productId, quantity })),
        }),
      );
      setDrawerOpen(true);
    },
    [],
  );

  const setQuantity = useCallback((lineId: string, quantity: number) => {
    setCart((prev) => ({
      ...prev,
      lines:
        quantity < 1
          ? prev.lines.filter((l) => l.id !== lineId)
          : prev.lines.map((l) =>
              l.id === lineId
                ? {
                    ...l,
                    quantity: Math.min(quantity, 20),
                    addons: (l.addons ?? []).map((a) => ({
                      ...a,
                      quantity: Math.min(quantity, 20),
                    })),
                  }
                : l,
            ),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const removeLine = useCallback((lineId: string) => {
    setCart((prev) => ({
      ...prev,
      lines: prev.lines.filter((l) => l.id !== lineId),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const setLineAddons = useCallback((lineId: string, addonIds: string[]) => {
    setCart((prev) => {
      const source = prev.lines.find((l) => l.id === lineId);
      if (!source) return prev;

      const nextAddons = addonIds.map((productId) => ({
        productId,
        quantity: source.quantity,
      }));
      const nextId = createLineId(
        source.productId,
        nextAddons.map((a) => a.productId),
      );

      // Drop the edited line, then merge into any existing line with the new config
      const others = prev.lines.filter((l) => l.id !== lineId);
      const duplicate = others.find((l) => l.id === nextId);
      const updatedLine = {
        ...source,
        id: nextId,
        addons: nextAddons,
      };

      const lines = duplicate
        ? others.map((l) =>
            l.id === nextId
              ? {
                  ...l,
                  quantity: Math.min(l.quantity + updatedLine.quantity, 20),
                  addons: nextAddons.map((a) => ({
                    ...a,
                    quantity: Math.min(l.quantity + updatedLine.quantity, 20),
                  })),
                }
              : l,
          )
        : [...others, updatedLine];

      return { ...prev, lines, updatedAt: new Date().toISOString() };
    });
  }, []);

  const clearCart = useCallback(() => setCart(emptyCart()), []);

  const replaceCart = useCallback((next: CartState) => {
    setCart({
      lines: Array.isArray(next.lines) ? next.lines : [],
      updatedAt: next.updatedAt || new Date().toISOString(),
    });
  }, []);

  const value: CartContextValue = {
    cart,
    validated,
    catalogue,
    itemCount,
    drawerOpen,
    openDrawer: () => setDrawerOpen(true),
    closeDrawer: () => setDrawerOpen(false),
    addItem,
    setQuantity,
    removeLine,
    setLineAddons,
    clearCart,
    replaceCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
