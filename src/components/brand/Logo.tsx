import Link from "next/link";
import { getAsset } from "@/lib/assets/manifest";

type LogoProps = {
  /** light = white+blue for dark backgrounds; dark = black+blue for light backgrounds */
  variant?: "light" | "dark";
  href?: string | null;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
};

const sizeClass = {
  sm: "h-6 md:h-7",
  md: "h-7 md:h-8",
  lg: "h-9 md:h-11",
  xl: "h-11 md:h-14",
};

const fallbackText = {
  sm: "text-xl tracking-[-0.04em]",
  md: "text-2xl tracking-[-0.04em]",
  lg: "text-4xl tracking-[-0.05em]",
  xl: "text-5xl tracking-[-0.05em]",
};

/**
 * Central logo component.
 * Uses real brand assets from /public/assets/brand when available.
 */
export function Logo({ variant = "dark", href = "/", className = "", size = "md" }: LogoProps) {
  const asset = getAsset(variant === "light" ? "brand-logo-light" : "brand-logo-dark");
  const color = variant === "light" ? "text-white" : "text-blu-deep";

  const mark = asset.src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset.src}
      alt={asset.alt}
      className={`${sizeClass[size]} w-auto object-contain object-left ${className}`}
    />
  ) : (
    <span
      className={`font-display font-semibold lowercase ${fallbackText[size]} ${color} ${className}`}
      aria-label="blu"
    >
      blu
    </span>
  );

  if (!href) return mark;
  return (
    <Link href={href} className="inline-flex items-center no-underline" aria-label="blu home">
      {mark}
    </Link>
  );
}
