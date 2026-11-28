"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type TextRevealProps = {
  children: ReactNode;
  className?: string;
  y?: number;
  duration?: number;
  delay?: number;
  immediate?: boolean;
};

export function TextReveal({
  children,
  className,
  y = 28,
  duration = 0.9,
  delay = 0,
  immediate = false,
}: TextRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (reduced) {
        gsap.set(el, { autoAlpha: 1, y: 0 });
        return;
      }

      const alreadyInView = el.getBoundingClientRect().top < window.innerHeight * 0.92;
      const tween = { autoAlpha: 1, y: 0, duration, delay, ease: "power3.out" as const };

      if (immediate || alreadyInView) {
        gsap.fromTo(el, { autoAlpha: 0, y }, tween);
        return;
      }

      gsap.fromTo(el, { autoAlpha: 0, y }, {
        ...tween,
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      });
    },
    { dependencies: [reduced, y, duration, delay, immediate], revertOnUpdate: true },
  );

  return (
    <div ref={ref} className={className} style={{ opacity: reduced ? 1 : undefined }}>
      {children}
    </div>
  );
}
