import { getAsset } from "@/lib/assets/manifest";
import { isMediaUrl, resolveMediaSrc } from "@/lib/media/resolve";

export function PlaceholderMedia({
  assetId,
  src,
  alt,
  className = "",
  label,
  fit = "contain",
  /** Image inset padding. Use "tight" for small cards / sliders. */
  inset = "default",
  /** Mild zoom so product fills more of the frame. */
  zoom = 1,
}: {
  /** Legacy asset-manifest id, or a public URL/path. */
  assetId?: string;
  /** Explicit image URL (preferred when from product media). */
  src?: string | null;
  alt?: string;
  className?: string;
  label?: string;
  fit?: "contain" | "cover";
  inset?: "default" | "tight" | "none";
  zoom?: number;
}) {
  const resolvedSrc = src || (assetId ? resolveMediaSrc(assetId) : null);
  const asset = assetId && !isMediaUrl(assetId) ? getAsset(assetId) : null;
  const imageAlt = alt || asset?.alt || "Blu product";
  const objectFit = (asset?.fit ?? fit) === "cover" ? "object-cover" : "object-contain";
  const plate =
    asset?.plate === "dark"
      ? "bg-[#05080a]"
      : asset?.plate === "light"
        ? "bg-blu-grey"
        : "bg-transparent";
  const insetClass =
    inset === "none" ? "p-0" : inset === "tight" ? "p-1.5 md:p-2" : "p-4 md:p-6";

  if (resolvedSrc) {
    return (
      <div className={`relative h-full w-full ${plate} ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resolvedSrc}
          alt={imageAlt}
          className={`h-full w-full ${objectFit} ${insetClass}`}
          style={zoom !== 1 ? { transform: `scale(${zoom})` } : undefined}
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`placeholder-media h-full w-full ${className}`}
      data-label={label ?? asset?.label ?? "Asset pending"}
      role="img"
      aria-label={imageAlt}
    />
  );
}
