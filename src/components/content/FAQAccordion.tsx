"use client";

import { useState } from "react";

function FAQItem({
  item,
  index,
  isOpen,
  onToggle,
}: {
  item: { question: string; answer: string };
  index: number;
  isOpen: boolean;
  onToggle: (index: number) => void;
}) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border transition-colors ${
        isOpen
          ? "border-blu-teal/40 bg-white shadow-sm"
          : "border-blu-border/80 bg-white/70 hover:border-blu-teal/30"
      }`}
    >
      <button
        type="button"
        className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left md:px-6 md:py-5"
        aria-expanded={isOpen}
        onClick={() => onToggle(index)}
      >
        <span className="font-medium leading-snug text-blu-deep md:text-[1.05rem]">
          {item.question}
        </span>
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg leading-none transition ${
            isOpen
              ? "bg-blu-teal text-white"
              : "bg-[#edf3f7] text-blu-deep/70"
          }`}
          aria-hidden
        >
          {isOpen ? "−" : "+"}
        </span>
      </button>
      {isOpen && (
        <div className="border-t border-blu-border/60 px-5 pb-5 pt-3 md:px-6 md:pb-6">
          <p className="max-w-prose text-[0.95rem] leading-relaxed text-blu-muted">
            {item.answer}
          </p>
        </div>
      )}
    </div>
  );
}

export function FAQAccordion({
  items,
  columns = 1,
}: {
  items: { question: string; answer: string }[];
  /** Split items into two top-aligned columns on large screens. */
  columns?: 1 | 2;
}) {
  const [open, setOpen] = useState<number | null>(0);

  const toggle = (index: number) => {
    setOpen((current) => (current === index ? null : index));
  };

  if (columns === 2) {
    const mid = Math.ceil(items.length / 2);
    const left = items.slice(0, mid);
    const right = items.slice(mid);

    return (
      <div className="grid gap-3 md:grid-cols-2 md:items-start md:gap-x-4 lg:gap-x-5">
        <div className="space-y-3">
          {left.map((item, i) => (
            <FAQItem
              key={item.question}
              item={item}
              index={i}
              isOpen={open === i}
              onToggle={toggle}
            />
          ))}
        </div>
        <div className="space-y-3">
          {right.map((item, i) => {
            const index = mid + i;
            return (
              <FAQItem
                key={item.question}
                item={item}
                index={index}
                isOpen={open === index}
                onToggle={toggle}
              />
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <FAQItem
          key={item.question}
          item={item}
          index={index}
          isOpen={open === index}
          onToggle={toggle}
        />
      ))}
    </div>
  );
}
