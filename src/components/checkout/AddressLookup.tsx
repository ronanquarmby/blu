"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  frostedInputCls,
  frostedItemCls,
  frostedPanelCls,
} from "@/components/ui/FrostedSelect";
import type { ZaAddressSuggestion } from "@/lib/address/za";

export function AddressLookup({
  onSelect,
}: {
  onSelect: (address: ZaAddressSuggestion) => void;
}) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ZaAddressSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (query.trim().length < 3) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }

    const handle = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/address/search?q=${encodeURIComponent(query.trim())}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Lookup failed");
        setResults(Array.isArray(data.results) ? data.results : []);
        setOpen(true);
      } catch (err) {
        setResults([]);
        setError(err instanceof Error ? err.message : "Lookup failed");
      } finally {
        setLoading(false);
      }
    }, 320);

    return () => window.clearTimeout(handle);
  }, [query]);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  return (
    <div ref={rootRef} className="relative sm:col-span-2">
      <label className="block text-sm">
        <span className="text-blu-muted">Find your address (South Africa)</span>
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (results.length) setOpen(true);
          }}
          placeholder="Start typing a street, suburb, estate or complex…"
          className={`mt-1 ${frostedInputCls}`}
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
        />
      </label>
      <p className="mt-1.5 text-xs text-blu-muted">
        Free OpenStreetMap lookup for SA roads, suburbs, estates and buildings. You can still edit
        fields below after selecting.
      </p>

      {loading && <p className="mt-2 text-xs text-blu-muted">Searching…</p>}
      {error && (
        <p className="mt-2 text-xs text-red-700" role="alert">
          {error}
        </p>
      )}

      {open && results.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className={`absolute z-20 mt-1 max-h-64 w-full overflow-auto p-1.5 ${frostedPanelCls}`}
        >
          {results.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                role="option"
                aria-selected={false}
                className={frostedItemCls}
                onClick={() => {
                  onSelect(item);
                  setQuery(item.label);
                  setOpen(false);
                }}
              >
                <span className="block font-medium">{item.line1}</span>
                <span className="mt-0.5 block text-xs text-blu-muted">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {open && !loading && query.trim().length >= 3 && results.length === 0 && !error && (
        <p className="mt-2 text-xs text-blu-muted">
          No matches found — try a street name, suburb or estate, or enter the address manually.
        </p>
      )}
    </div>
  );
}
