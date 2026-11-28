/**
 * Subtle brand-colored break between full-bleed homepage slides.
 * Deep navy reads as intentional pacing instead of a white gap.
 */
export function SlideDivider() {
  return (
    <div className="relative h-3 bg-blu-deep md:h-3.5" aria-hidden>
      <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-blu-pale/25" />
    </div>
  );
}
