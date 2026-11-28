import { getAsset } from "@/lib/assets/manifest";

/** True when value is already a public URL or path (not an asset manifest id). */
export function isMediaUrl(value: string | null | undefined): boolean {
  if (!value) return false;
  return (
    value.startsWith("/") ||
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:")
  );
}

/**
 * Resolve a storefront media ref to a usable src.
 * Accepts uploaded/public URLs or legacy asset-manifest ids.
 */
export function resolveMediaSrc(ref: string | null | undefined): string | null {
  if (!ref) return null;
  if (isMediaUrl(ref)) return ref;
  return getAsset(ref).src;
}

export function resolveMediaAlt(ref: string | null | undefined, fallback = "Blu product"): string {
  if (!ref) return fallback;
  if (isMediaUrl(ref)) return fallback;
  return getAsset(ref).alt || fallback;
}
