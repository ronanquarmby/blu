"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function ImageReveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (reduced) {
        gsap.set(el, { clipPath: "inset(0% 0% 0% 0%)", autoAlpha: 1 });
        return;
      }

      const alreadyInView = el.getBoundingClientRect().top < window.innerHeight * 0.95;
      const tween = {
        clipPath: "inset(0% 0% 0% 0%)",
        autoAlpha: 1,
        duration: 1.05,
        delay,
        ease: "power3.out" as const,
      };

      if (alreadyInView) {
        gsap.fromTo(el, { clipPath: "inset(8% 0% 0% 0%)", autoAlpha: 0.55 }, tween);
        return;
      }

      gsap.fromTo(
        el,
        { clipPath: "inset(12% 0% 0% 0%)", autoAlpha: 0.4 },
        {
          ...tween,
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        },
      );
    },
    { dependencies: [reduced, delay], revertOnUpdate: true },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
