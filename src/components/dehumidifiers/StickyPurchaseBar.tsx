"use client";

import { useEffect, useState } from "react";
import { PrimaryButton } from "@/components/ui/PrimaryButton";

export function StickyPurchaseBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const choose = document.getElementById("choose");
      const chooseRect = choose?.getBoundingClientRect();
      const pastHero = window.scrollY > window.innerHeight * 0.55;
      const chooseInView =
        !!chooseRect &&
        chooseRect.top < window.innerHeight * 0.65 &&
        chooseRect.bottom > window.innerHeight * 0.2;
      setVisible(pastHero && !chooseInView);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 top-0 z-30 flex justify-center p-4 md:inset-x-auto md:right-6 md:top-24 md:justify-end md:p-0 ${
        visible ? "opacity-100" : "opacity-0"
      } transition-opacity duration-300`}
      aria-hidden={!visible}
    >
      <div
        className={`pointer-events-auto transition-transform duration-300 ${
          visible ? "translate-y-0" : "-translate-y-3"
        }`}
      >
        <PrimaryButton
          href="#choose"
          size="lg"
          arrow
          className={`shadow-xl ${!visible ? "pointer-events-none" : ""}`}
        >
          Choose Your Blu
        </PrimaryButton>
      </div>
    </div>
  );
}
