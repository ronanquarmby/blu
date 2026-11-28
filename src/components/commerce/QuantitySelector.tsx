"use client";

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 20,
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <div className="inline-flex items-center overflow-hidden rounded-2xl border-0 bg-white/55 text-blu-deep shadow-xl backdrop-blur-sm">
      <button
        type="button"
        aria-label="Decrease quantity"
        className="cursor-pointer px-3 py-2 text-blu-deep transition hover:bg-blu-deep/5 disabled:opacity-40"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
      >
        −
      </button>
      <span className="min-w-10 text-center text-sm tabular-nums">{value}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        className="cursor-pointer px-3 py-2 text-blu-deep transition hover:bg-blu-deep/5 disabled:opacity-40"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
      >
        +
      </button>
    </div>
  );
}
