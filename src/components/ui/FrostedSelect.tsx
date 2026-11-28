"use client";

import { useEffect, useRef, useState } from "react";

export type FrostedSelectOption = {
  id: string;
  label: string;
  description?: string;
};

export const frostedPanelCls =
  "rounded-2xl border-0 bg-white/55 text-blu-deep shadow-xl backdrop-blur-sm";
export const frostedInputCls =
  "w-full rounded-2xl border-0 bg-white/55 px-3 py-2.5 text-blu-deep shadow-xl backdrop-blur-sm outline-none transition focus:outline-none focus:ring-0";
export const frostedItemCls =
  "block w-full cursor-pointer rounded-xl px-3 py-2.5 text-left text-sm text-blu-deep/85 transition hover:bg-blu-deep/5 hover:text-blu-deep";

const panelCls = frostedPanelCls;
const itemCls = frostedItemCls;

export function FrostedSelect({
  label,
  value,
  options,
  onChange,
  placeholder = "Select an option",
  disabled = false,
  className = "",
}: {
  label?: string;
  value: string;
  options: FrostedSelectOption[];
  onChange: (id: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option.id === value);
  const triggerLabel = selected?.label ?? placeholder;

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className={`block text-sm ${className}`} ref={rootRef}>
      {label && <span className="text-blu-muted">{label}</span>}
      <div className={`relative ${label ? "mt-1" : ""}`}>
        <button
          type="button"
          aria-expanded={open}
          aria-haspopup="listbox"
          disabled={disabled || options.length === 0}
          onClick={() => setOpen((current) => !current)}
          className={`inline-flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-2.5 text-left disabled:cursor-not-allowed disabled:opacity-60 ${panelCls}`}
        >
          <span className="min-w-0 truncate">{triggerLabel}</span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            className={`shrink-0 opacity-80 transition ${open ? "rotate-180" : ""}`}
            aria-hidden
          >
            <path
              d="M3.5 6.25 8 10.75l4.5-4.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {open && options.length > 0 && (
          <div className="absolute left-0 right-0 top-full z-20 mt-2">
            <div className={`p-2 ${panelCls}`} role="listbox" aria-label={label || "Options"}>
              {options.map((option) => {
                const isSelected = option.id === value;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`${itemCls} ${
                      isSelected ? "bg-blu-deep/5 font-medium text-blu-deep" : ""
                    }`}
                    onClick={() => {
                      onChange(option.id);
                      setOpen(false);
                    }}
                  >
                    <span className="block">{option.label}</span>
                    {option.description && (
                      <span className="mt-0.5 block text-xs text-blu-muted">
                        {option.description}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
