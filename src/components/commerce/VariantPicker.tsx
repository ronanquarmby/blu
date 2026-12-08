"use client";

import type { ProductVariantChoice } from "@/lib/types/product";

type Finish = {
  fill: string;
  text: string;
  border: string;
  ink: string;
};

const FINISHES: { test: RegExp; finish: Finish }[] = [
  {
    test: /\bstainless\b|\bsteel\b/i,
    finish: { fill: "#C5CED4", text: "#1B2428", border: "#7D8B94", ink: "#4E5C64" },
  },
  {
    test: /\bchrome\b/i,
    finish: { fill: "#E6EBEE", text: "#1B2428", border: "#8D99A1", ink: "#4E5C64" },
  },
  {
    test: /\bsilver\b/i,
    finish: { fill: "#D5DADF", text: "#1B2428", border: "#8A969E", ink: "#4E5C64" },
  },
  {
    test: /\bnickel\b/i,
    finish: { fill: "#B7B1A8", text: "#1B2428", border: "#7A746C", ink: "#5C564F" },
  },
  {
    test: /\bbrass\b|\bgold\b/i,
    finish: { fill: "#C6A15B", text: "#1B2428", border: "#8C7034", ink: "#6E5624" },
  },
  {
    test: /\bcopper\b/i,
    finish: { fill: "#C4845A", text: "#1B2428", border: "#8C5A38", ink: "#6E4228" },
  },
  {
    test: /\bbronze\b/i,
    finish: { fill: "#8C6A45", text: "#FFFFFF", border: "#6E5132", ink: "#6E5132" },
  },
  {
    test: /\bcharcoal\b|\bgraphite\b/i,
    finish: { fill: "#3A3F44", text: "#FFFFFF", border: "#3A3F44", ink: "#3A3F44" },
  },
  {
    test: /\bblack\b/i,
    finish: { fill: "#141414", text: "#FFFFFF", border: "#141414", ink: "#141414" },
  },
  {
    test: /\bwhite\b|\bivory\b/i,
    finish: { fill: "#F4F4F1", text: "#1B2428", border: "#C5C5C0", ink: "#3A3A36" },
  },
  {
    test: /\bgrey\b|\bgray\b/i,
    finish: { fill: "#8E969C", text: "#FFFFFF", border: "#6E767C", ink: "#5C656B" },
  },
  {
    test: /\bnavy\b/i,
    finish: { fill: "#1B3A4B", text: "#FFFFFF", border: "#1B3A4B", ink: "#1B3A4B" },
  },
  {
    test: /\bblue\b/i,
    finish: { fill: "#2F6F8F", text: "#FFFFFF", border: "#2F6F8F", ink: "#2F6F8F" },
  },
  {
    test: /\bred\b/i,
    finish: { fill: "#8E2F2F", text: "#FFFFFF", border: "#8E2F2F", ink: "#8E2F2F" },
  },
  {
    test: /\bgreen\b/i,
    finish: { fill: "#2F6B4F", text: "#FFFFFF", border: "#2F6B4F", ink: "#2F6B4F" },
  },
  {
    test: /\bbeige\b/i,
    finish: { fill: "#E4D5C3", text: "#1B2428", border: "#B5A48F", ink: "#6E6254" },
  },
  {
    test: /\bbrown\b/i,
    finish: { fill: "#6B4A32", text: "#FFFFFF", border: "#6B4A32", ink: "#6B4A32" },
  },
];

function finishFor(title: string): Finish | null {
  return FINISHES.find((entry) => entry.test.test(title))?.finish ?? null;
}

export function VariantPicker({
  variants,
  value,
  onChange,
}: {
  variants: ProductVariantChoice[];
  value: string;
  onChange: (id: string) => void;
}) {
  if (variants.length < 2) return null;

  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Choose a style">
      {variants.map((variant) => {
        const selected = variant.id === value;
        const finish = finishFor(variant.title);
        return (
          <button
            key={variant.id}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={!variant.available}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onChange(variant.id);
            }}
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${
              finish
                ? ""
                : selected
                  ? "border-blu-deep bg-blu-deep text-white"
                  : "border-blu-deep/15 bg-white text-blu-deep hover:border-blu-deep/40"
            }`}
            style={
              finish
                ? {
                    backgroundColor: selected ? finish.fill : "#ffffff",
                    color: selected ? finish.text : finish.ink,
                    borderColor: finish.border,
                  }
                : undefined
            }
          >
            {variant.title}
          </button>
        );
      })}
    </div>
  );
}
