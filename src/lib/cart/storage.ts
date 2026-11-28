"use client";

import type { CartState } from "./types";

export const CART_STORAGE_KEY = "blu.cart.v1";

export const emptyCart = (): CartState => ({
  lines: [],
  updatedAt: new Date().toISOString(),
});

export function readCart(): CartState {
  if (typeof window === "undefined") return emptyCart();
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return emptyCart();
    const parsed = JSON.parse(raw) as CartState;
    if (!parsed || !Array.isArray(parsed.lines)) return emptyCart();
    return parsed;
  } catch {
    return emptyCart();
  }
}

export function writeCart(cart: CartState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  window.dispatchEvent(new CustomEvent("blu:cart", { detail: cart }));
}
