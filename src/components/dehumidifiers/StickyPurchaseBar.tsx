"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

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
    <>
      <Link
        href="#choose"
        tabIndex={visible ? 0 : -1}
        aria-hidden={!visible}
        style={{ transform: visible ? "translateY(-50%)" : "translate(100%, -50%)" }}
        className={`pointer-events-auto fixed right-0 top-1/2 z-20 flex cursor-pointer items-center gap-2 overflow-hidden whitespace-nowrap rounded-l-[1.35rem] rounded-r-none bg-blu-teal pl-4 pr-3 text-sm font-medium leading-none tracking-wide text-white shadow-[-8px_0_24px_rgba(2,37,52,0.22)] transition-[transform,background-color,opacity] duration-300 [writing-mode:vertical-rl] [padding-top:1.75rem] [padding-bottom:1.75rem] hover:bg-blu-deep ${
          visible ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        Choose Your Blu
        <span aria-hidden>→</span>
      </Link>
    </>
  );
}
