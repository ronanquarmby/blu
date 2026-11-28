"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export function HoverLift({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  return (
    <div
      ref={ref}
      className={className}
      onMouseEnter={() => {
        if (reduced || !ref.current) return;
        gsap.to(ref.current, { y: -2, duration: 0.18, ease: "power2.out" });
      }}
      onMouseLeave={() => {
        if (reduced || !ref.current) return;
        gsap.to(ref.current, { y: 0, duration: 0.22, ease: "power2.out" });
      }}
    >
      {children}
    </div>
  );
}
