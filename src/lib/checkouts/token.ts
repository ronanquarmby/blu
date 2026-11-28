/** Browser storage key for the open checkout recovery token. */
export const CHECKOUT_TOKEN_KEY = "blu.checkout.token.v1";

export function readCheckoutToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(CHECKOUT_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function writeCheckoutToken(token: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CHECKOUT_TOKEN_KEY, token);
  } catch {
    /* ignore quota */
  }
}

export function clearCheckoutToken() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(CHECKOUT_TOKEN_KEY);
  } catch {
    /* ignore */
  }
}
