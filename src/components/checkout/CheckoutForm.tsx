"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CartSummary } from "@/components/cart/CartSummary";
import { useCart } from "@/components/cart/CartProvider";
import { AddressLookup } from "@/components/checkout/AddressLookup";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import {
  FrostedSelect,
  frostedInputCls,
  frostedPanelCls,
} from "@/components/ui/FrostedSelect";
import { formatMoney, storeConfig } from "@/lib/config/store";
import type { ZaAddressSuggestion } from "@/lib/address/za";
import {
  clearCheckoutToken,
  readCheckoutToken,
  writeCheckoutToken,
} from "@/lib/checkouts/token";

type AccountMode = "guest" | "login" | "register";

type FormState = {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  password: string;
  line1: string;
  line2: string;
  unitNumber: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  billingSameAsShipping: boolean;
  discountCode: string;
  shippingMethodId: string;
};

type CustomerProfile = {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  defaultAddress: {
    line1: string;
    line2: string | null;
    unitNumber: string | null;
    city: string;
    province: string;
    postalCode: string;
    country: string;
  } | null;
};

const initial: FormState = {
  email: "",
  phone: "",
  firstName: "",
  lastName: "",
  password: "",
  line1: "",
  line2: "",
  unitNumber: "",
  city: "",
  province: "",
  postalCode: "",
  country: "ZA",
  billingSameAsShipping: true,
  discountCode: "",
  shippingMethodId: "",
};

type ShippingQuote = {
  id: string;
  name: string;
  priceMinor: number;
};

function applyCustomerToForm(customer: CustomerProfile): FormState {
  const address = customer.defaultAddress;
  return {
    ...initial,
    email: customer.email ?? "",
    phone: customer.phone ?? "",
    firstName: customer.firstName ?? "",
    lastName: customer.lastName ?? "",
    line1: address?.line1 ?? "",
    line2: address?.line2 ?? "",
    unitNumber: address?.unitNumber ?? "",
    city: address?.city ?? "",
    province: address?.province ?? "",
    postalCode: address?.postalCode ?? "",
    country: address?.country ?? "ZA",
  };
}

export function CheckoutForm() {
  const { cart, validated, catalogue, clearCart } = useCart();
  const router = useRouter();
  const [form, setForm] = useState<FormState>(initial);
  const [recoveryApplied, setRecoveryApplied] = useState(false);
  const [mode, setMode] = useState<AccountMode>("guest");
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [discountDraft, setDiscountDraft] = useState("");
  const [appliedDiscountMinor, setAppliedDiscountMinor] = useState(0);
  const [appliedDiscountLabel, setAppliedDiscountLabel] = useState<string | null>(null);
  const [discountError, setDiscountError] = useState<string | null>(null);
  const [discountLoading, setDiscountLoading] = useState(false);
  const [shippingQuotes, setShippingQuotes] = useState<ShippingQuote[]>([]);
  const [shippingLoading, setShippingLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (cancelled) return;
        if (data.customer) {
          setCustomer(data.customer);
          setForm(applyCustomerToForm(data.customer));
          setMode("guest");
        }
      } catch {
        // Guest remains available if session lookup fails
      } finally {
        if (!cancelled) setSessionChecked(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setShippingLoading(true);
    (async () => {
      try {
        const res = await fetch(
          `/api/shipping/quotes?country=${encodeURIComponent(form.country || "ZA")}&subtotalMinor=${validated.subtotalMinor}`,
        );
        const data = await res.json();
        if (cancelled) return;
        const quotes = Array.isArray(data.quotes) ? (data.quotes as ShippingQuote[]) : [];
        setShippingQuotes(quotes);
        setForm((prev) => {
          if (quotes.some((q) => q.id === prev.shippingMethodId)) return prev;
          return { ...prev, shippingMethodId: quotes[0]?.id ?? "" };
        });
      } catch {
        if (!cancelled) setShippingQuotes([]);
      } finally {
        if (!cancelled) setShippingLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [form.country, validated.subtotalMinor]);

  const selectedShipping = shippingQuotes.find((q) => q.id === form.shippingMethodId) ?? null;
  const shippingMinor = selectedShipping?.priceMinor ?? 0;

  const canSubmit = useMemo(
    () => validated.lines.length > 0 && !loading,
    [validated.lines.length, loading],
  );

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function clearDiscount() {
    setForm((prev) => ({ ...prev, discountCode: "" }));
    setDiscountDraft("");
    setAppliedDiscountMinor(0);
    setAppliedDiscountLabel(null);
    setDiscountError(null);
  }

  async function applyDiscountCode(codeRaw: string, opts?: { silent?: boolean }) {
    setDiscountError(null);
    const code = codeRaw.trim();
    if (!code) {
      if (!opts?.silent) setDiscountError("Enter a discount code.");
      return false;
    }
    setDiscountLoading(true);
    try {
      const res = await fetch("/api/discounts/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          subtotalMinor: validated.subtotalMinor,
          email: form.email || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? "Invalid discount code.");
      }
      const isFreeShipping = data.type === "FREE_SHIPPING";
      if (!data.discountMinor && !isFreeShipping) {
        throw new Error("This code does not reduce the product total.");
      }
      setForm((prev) => ({ ...prev, discountCode: data.code }));
      setDiscountDraft(data.code);
      setAppliedDiscountMinor(data.discountMinor ?? 0);
      setAppliedDiscountLabel(
        data.label ?? (isFreeShipping ? "Free shipping" : data.code),
      );
      return true;
    } catch (err) {
      setAppliedDiscountMinor(0);
      setAppliedDiscountLabel(null);
      setForm((prev) => ({ ...prev, discountCode: "" }));
      if (!opts?.silent) {
        setDiscountError(err instanceof Error ? err.message : "Invalid discount code.");
      }
      return false;
    } finally {
      setDiscountLoading(false);
    }
  }

  async function applyDiscount() {
    await applyDiscountCode(discountDraft);
  }

  useEffect(() => {
    if (recoveryApplied || validated.subtotalMinor <= 0) return;
    let code = "";
    try {
      code = sessionStorage.getItem("blu.recover.discount")?.trim() ?? "";
    } catch {
      code = "";
    }
    if (!code) {
      setRecoveryApplied(true);
      return;
    }
    applyDiscountCode(code, { silent: true }).finally(() => {
      try {
        sessionStorage.removeItem("blu.recover.discount");
      } catch {
        /* ignore */
      }
      setRecoveryApplied(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once after cart ready
  }, [recoveryApplied, validated.subtotalMinor]);

  useEffect(() => {
    if (!form.discountCode) return;
    let cancelled = false;
    (async () => {
      const res = await fetch("/api/discounts/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: form.discountCode,
          subtotalMinor: validated.subtotalMinor,
          email: form.email || undefined,
        }),
      });
      const data = await res.json();
      if (cancelled) return;
      if (!res.ok || !data.ok) {
        clearDiscount();
        setDiscountError(data.error ?? "Discount no longer applies to this cart.");
        return;
      }
      setAppliedDiscountMinor(data.discountMinor ?? 0);
      setAppliedDiscountLabel(
        data.label ??
          (data.type === "FREE_SHIPPING" ? "Free shipping" : data.code),
      );
    })().catch(() => {
      if (!cancelled) clearDiscount();
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refresh when cart total or email changes
  }, [validated.subtotalMinor, form.email, form.discountCode]);

  useEffect(() => {
    const email = form.email.trim();
    if (!email || !email.includes("@") || validated.lines.length === 0) return;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/checkouts/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            token: readCheckoutToken(),
            email,
            discountCode: form.discountCode || undefined,
            cart,
          }),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data.checkout?.token) writeCheckoutToken(data.checkout.token);
      } catch {
        /* non-blocking */
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [form.email, form.discountCode, cart, validated.lines.length]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not sign in.");
      setCustomer(data.customer);
      setForm(applyCustomerToForm(data.customer));
      setMode("guest");
      setForm((prev) => ({ ...prev, password: "" }));
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function createAccount(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
          firstName: form.firstName,
          lastName: form.lastName,
          phone: form.phone,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not create account.");
      setCustomer(data.customer);
      setForm((prev) => ({
        ...applyCustomerToForm(data.customer),
        line1: prev.line1,
        line2: prev.line2,
        city: prev.city,
        province: prev.province,
        postalCode: prev.postalCode,
        country: prev.country,
        password: "",
      }));
      setMode("guest");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Could not create account.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    setCustomer(null);
    setForm(initial);
    setMode("guest");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const idempotencyKey =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `checkout_${Date.now()}`;

      const createAccountOnOrder = !customer && mode === "register";

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({
          customer: {
            email: form.email,
            phone: form.phone,
            firstName: form.firstName,
            lastName: form.lastName,
            createAccount: createAccountOnOrder,
            password: createAccountOnOrder ? form.password : undefined,
          },
          shipping: {
            line1: form.line1,
            line2: form.line2,
            unitNumber: form.unitNumber,
            city: form.city,
            province: form.province,
            postalCode: form.postalCode,
            country: form.country,
          },
          billingSameAsShipping: form.billingSameAsShipping,
          shippingMethodId: form.shippingMethodId,
          discountCode: form.discountCode,
          checkoutToken: readCheckoutToken() ?? undefined,
          cart,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Checkout failed. Please try again.");
      }

      clearCart();
      clearCheckoutToken();
      const redirect =
        data.payment?.redirectUrl ??
        `/checkout/success?order=${data.order.id}`;
      router.push(redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
    } finally {
      setLoading(false);
    }
  }

  if (validated.lines.length === 0) {
    return (
      <div className="max-w-md">
        <p className="text-blu-muted">Your cart is empty.</p>
        <PrimaryButton href="/shop" className="mt-6">
          Continue shopping
        </PrimaryButton>
      </div>
    );
  }

  if (!sessionChecked) {
    return <p className="text-sm text-blu-muted">Loading checkout…</p>;
  }

  const modeTabs: { id: AccountMode; label: string }[] = [
    { id: "guest", label: "Guest" },
    { id: "login", label: "Sign in" },
    { id: "register", label: "Create account" },
  ];

  return (
    <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-10">
        <section className="space-y-4">
          <h2 className="font-display text-2xl text-blu-deep">Account</h2>

          {customer ? (
            <div className={`px-4 py-4 ${frostedPanelCls}`}>
              <p className="text-sm text-blu-deep">
                Signed in as <span className="font-medium">{customer.email}</span>
              </p>
              <p className="mt-1 text-sm text-blu-muted">
                Your details are filled in below. You can still edit them for this order.
              </p>
              <button
                type="button"
                onClick={signOut}
                className="mt-3 cursor-pointer text-sm text-blu-teal hover:underline"
              >
                Sign out
              </button>
            </div>
          ) : (
            <>
              <div
                role="tablist"
                aria-label="Checkout account options"
                className={`inline-flex p-1 ${frostedPanelCls}`}
              >
                {modeTabs.map((tab) => {
                  const active = mode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setMode(tab.id);
                        setAuthError(null);
                      }}
                      className={`cursor-pointer rounded-xl px-3.5 py-2 text-sm transition ${
                        active
                          ? "bg-blu-deep text-white"
                          : "text-blu-muted hover:text-blu-deep"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {mode === "guest" && (
                <p className="text-sm text-blu-muted">
                  Continue as a guest — no account required. You can create one later.
                </p>
              )}

              {mode === "login" && (
                <form onSubmit={signIn} className={`space-y-3 p-4 ${frostedPanelCls}`}>
                  <p className="text-sm text-blu-muted">
                    Returning customer? Sign in to use your saved details.
                  </p>
                  <Field
                    label="Email"
                    type="email"
                    value={form.email}
                    onChange={(v) => update("email", v)}
                    required
                  />
                  <Field
                    label="Password"
                    type="password"
                    value={form.password}
                    onChange={(v) => update("password", v)}
                    required
                  />
                  {authError && (
                    <p className="text-sm text-red-700" role="alert">
                      {authError}
                    </p>
                  )}
                  <PrimaryButton type="submit" disabled={authLoading}>
                    {authLoading ? "Signing in…" : "Sign in"}
                  </PrimaryButton>
                </form>
              )}

              {mode === "register" && (
                <div className={`p-4 ${frostedPanelCls}`}>
                  <p className="text-sm text-blu-muted">
                    Create an account while you check out. We’ll save your details for next time.
                  </p>
                </div>
              )}
            </>
          )}
        </section>

        {(mode !== "login" || customer) && (
          <form id="checkout-form" onSubmit={onSubmit} className="space-y-10">
            <section className="space-y-4">
              <h2 className="font-display text-2xl text-blu-deep">Contact</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="First name"
                  value={form.firstName}
                  onChange={(v) => update("firstName", v)}
                  required
                />
                <Field
                  label="Last name"
                  value={form.lastName}
                  onChange={(v) => update("lastName", v)}
                  required
                />
                <Field
                  label="Email"
                  type="email"
                  value={form.email}
                  onChange={(v) => update("email", v)}
                  required
                  className="sm:col-span-2"
                />
                <Field
                  label="Phone (optional)"
                  value={form.phone}
                  onChange={(v) => update("phone", v)}
                  className="sm:col-span-2"
                />
                {!customer && mode === "register" && (
                  <Field
                    label="Password (min. 8 characters)"
                    type="password"
                    value={form.password}
                    onChange={(v) => update("password", v)}
                    required
                    className="sm:col-span-2"
                  />
                )}
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="font-display text-2xl text-blu-deep">Delivery</h2>
              <p className="text-sm text-blu-muted">
                Search for a South African address, then add your unit number if you live in a
                complex or estate. Final shipping rates pending merchant configuration.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <AddressLookup
                  onSelect={(address: ZaAddressSuggestion) => {
                    setForm((prev) => ({
                      ...prev,
                      line1: address.line1,
                      line2: address.suburb && !prev.unitNumber ? address.suburb : prev.line2,
                      city: address.city,
                      province: address.province,
                      postalCode: address.postalCode || prev.postalCode,
                      country: "ZA",
                    }));
                  }}
                />
                <Field
                  label="Unit / complex number"
                  value={form.unitNumber}
                  onChange={(v) => update("unitNumber", v)}
                  className="sm:col-span-2"
                />
                <Field
                  label="Street / building / estate"
                  value={form.line1}
                  onChange={(v) => update("line1", v)}
                  required
                  className="sm:col-span-2"
                />
                <Field
                  label="Suburb / additional details"
                  value={form.line2}
                  onChange={(v) => update("line2", v)}
                  className="sm:col-span-2"
                />
                <Field label="City" value={form.city} onChange={(v) => update("city", v)} required />
                <Field
                  label="Province"
                  value={form.province}
                  onChange={(v) => update("province", v)}
                  required
                />
                <Field
                  label="Postal code"
                  value={form.postalCode}
                  onChange={(v) => update("postalCode", v)}
                  required
                />
                <FrostedSelect
                  label="Country"
                  value={form.country}
                  onChange={(id) => update("country", id)}
                  options={[{ id: "ZA", label: "South Africa" }]}
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-blu-deep">
                <input
                  type="checkbox"
                  checked={form.billingSameAsShipping}
                  onChange={(e) => update("billingSameAsShipping", e.target.checked)}
                />
                Billing address same as shipping
              </label>
            </section>

            <section className="space-y-4">
              <h2 className="font-display text-2xl text-blu-deep">Shipping</h2>
              <FrostedSelect
                label="Shipping option"
                value={form.shippingMethodId}
                onChange={(id) => update("shippingMethodId", id)}
                disabled={shippingLoading || shippingQuotes.length === 0}
                placeholder={
                  shippingLoading
                    ? "Loading shipping options…"
                    : "No shipping options available yet"
                }
                options={shippingQuotes.map((quote) => ({
                  id: quote.id,
                  label: `${quote.name} — ${formatMoney(quote.priceMinor)}`,
                }))}
              />
              {/* Keep a native value for form validation when rates exist */}
              {shippingQuotes.length > 0 && (
                <input type="hidden" name="shippingMethodId" value={form.shippingMethodId} required />
              )}
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-2xl text-blu-deep">Payment</h2>
              <p className="text-sm text-blu-muted">
                Provider: <strong>{storeConfig.payment.provider}</strong>
                {storeConfig.payment.testMode ? " (test mode)" : ""}. Card details are never stored
                by Blu. Live payments require approved merchant credentials.
              </p>
            </section>

            <div className="lg:hidden">
              {error && (
                <p className="mb-4 text-sm text-red-700" role="alert">
                  {error}
                </p>
              )}
              <PrimaryButton type="submit" className="w-full" disabled={!canSubmit}>
                {loading ? "Processing…" : "Place order"}
              </PrimaryButton>
            </div>
          </form>
        )}
      </div>

      <aside className={`h-fit p-6 ${frostedPanelCls}`}>
        <div className="mb-5 border-b border-blu-deep/10 pb-5">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-blu-muted">
            Discount code
          </p>
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              value={discountDraft}
              onChange={(e) => {
                setDiscountDraft(e.target.value);
                setDiscountError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void applyDiscount();
                }
              }}
              placeholder="Enter code"
              className={`min-w-0 flex-1 text-sm ${frostedInputCls}`}
              autoComplete="off"
            />
            <button
              type="button"
              onClick={() => void applyDiscount()}
              disabled={discountLoading}
              className="shrink-0 cursor-pointer rounded-full border-0 bg-blu-deep px-4 py-2 text-sm font-medium text-white shadow-xl transition hover:bg-blu-teal disabled:pointer-events-none disabled:opacity-50"
            >
              {discountLoading ? "…" : "Apply"}
            </button>
          </div>
          {discountError && (
            <p className="mt-2 text-xs text-red-700" role="alert">
              {discountError}
            </p>
          )}
          {appliedDiscountLabel && appliedDiscountMinor > 0 && (
            <div className="mt-2 flex items-center justify-between gap-2 text-xs text-blu-teal">
              <span>Applied: {appliedDiscountLabel}</span>
              <button
                type="button"
                onClick={clearDiscount}
                className="cursor-pointer text-blu-muted hover:text-blu-deep hover:underline"
              >
                Remove
              </button>
            </div>
          )}
        </div>

        <h2 className="font-display text-xl text-blu-deep">Order summary</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {validated.lines.map((line) => {
            const product = catalogue.find((p) => p.id === line.productId);
            return (
              <li key={line.id} className="space-y-1.5">
                <div className="flex justify-between gap-3">
                  <span className="min-w-0">
                    <span className="font-medium text-blu-deep">{line.productName}</span>
                    <span className="text-blu-muted"> × {line.quantity}</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-blu-deep">
                    {formatMoney(line.unitPriceMinor * line.quantity)}
                  </span>
                </div>
                {line.addons.length > 0 ? (
                  <ul className="space-y-1 border-l border-blu-deep/10 pl-3">
                    {line.addons.map((addon) => {
                      const addonProduct = catalogue.find((p) => p.id === addon.productId);
                      const addonName =
                        addonProduct?.shortName || addonProduct?.name || addon.productId;
                      const unit = addonProduct?.priceMinor ?? 0;
                      return (
                        <li
                          key={`${line.id}-${addon.productId}`}
                          className="flex justify-between gap-3 text-xs text-blu-muted"
                        >
                          <span className="min-w-0">
                            + {addonName}
                            <span> × {addon.quantity}</span>
                          </span>
                          <span className="shrink-0 tabular-nums">
                            {formatMoney(unit * addon.quantity)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
                {line.addons.length > 0 || (product && line.quantity > 1) ? (
                  <div className="flex justify-between gap-3 text-[0.7rem] text-blu-muted">
                    <span>Line total</span>
                    <span className="tabular-nums">{formatMoney(line.lineTotalMinor)}</span>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
        <div className="mt-4">
          <CartSummary
            cart={validated}
            discountMinor={appliedDiscountMinor}
            shippingMinor={shippingMinor}
            shippingConfigured={shippingQuotes.length > 0}
          />
        </div>
        {error && (
          <p className="mt-4 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}
        {(mode !== "login" || customer) && (
          <PrimaryButton
            type="submit"
            form="checkout-form"
            className="mt-6 hidden w-full lg:inline-flex"
            disabled={!canSubmit}
          >
            {loading ? "Processing…" : "Place order"}
          </PrimaryButton>
        )}
        <p className="mt-3 text-xs text-blu-muted">
          By placing an order you agree to the Terms once published. Policies are editable
          placeholders.
        </p>
      </aside>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  className?: string;
}) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="text-blu-muted">{label}</span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`mt-1 ${frostedInputCls}`}
      />
    </label>
  );
}
