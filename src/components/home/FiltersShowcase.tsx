"use client";

import { motion, useReducedMotion } from "framer-motion";
import { TextReveal } from "@/lib/rde";
import { PrimaryButton } from "@/components/ui/PrimaryButton";

const cartridges = [
  {
    id: "ppc",
    label: "PPC",
    hint: "Particles & chlorine",
    image: "/assets/products/filters/cartridge-ppc.png",
  },
  {
    id: "ro",
    label: "RO",
    hint: "Deep purification",
    image: "/assets/products/filters/cartridge-ro.png",
  },
  {
    id: "t33",
    label: "T33",
    hint: "Taste polish",
    image: "/assets/products/filters/cartridge-t33.png",
  },
];

export function FiltersShowcase() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="filters"
      data-blu-slide="water"
      className="relative -mt-px overflow-hidden bg-[#022534] text-white"
    >
      <div className="relative w-full min-h-[100svh] md:min-h-0 md:aspect-[16/9]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/lifestyle/filters-lifestyle-kitchen.webp"
          alt="Blu under-sink RO water filter installed in a modern kitchen"
          className="absolute inset-0 h-full w-full object-cover object-[center_55%] md:object-[center_50%]"
          width={1920}
          height={1080}
          decoding="async"
        />

        <div
          className="pointer-events-none absolute inset-0 hidden md:block"
          style={{
            background:
              "linear-gradient(90deg, rgba(2,37,52,0.78) 0%, rgba(2,37,52,0.55) 30%, rgba(2,37,52,0.22) 52%, transparent 72%)",
          }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 md:hidden"
          style={{
            background:
              "linear-gradient(180deg, rgba(2,37,52,0.62) 0%, rgba(2,37,52,0.48) 45%, rgba(2,37,52,0.62) 100%)",
          }}
          aria-hidden
        />

        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-24 md:h-32"
          style={{
            background:
              "linear-gradient(180deg, rgba(237,243,247,0.7) 0%, rgba(237,243,247,0.25) 45%, rgba(237,243,247,0) 100%)",
          }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-28 md:h-40"
          style={{
            background:
              "linear-gradient(180deg, rgba(237,243,247,0) 0%, rgba(237,243,247,0.45) 50%, #edf3f7 100%)",
          }}
          aria-hidden
        />

        <div className="absolute inset-0 z-10 flex items-center py-28 md:py-0">
          <div className="blu-container-wide w-full">
            <div className="max-w-xl">
              <TextReveal>
                <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-blu-pale">
                  Water Filters
                </p>
              </TextReveal>
              <TextReveal delay={0.08}>
                <h2 className="mt-3 font-display text-[clamp(2.15rem,8vw,3.75rem)] font-semibold leading-[1.02] tracking-[-0.03em] md:mt-4">
                  <span className="block text-white">Purer Water.</span>
                  <span className="block text-blu-pale">Stage by Stage.</span>
                </h2>
              </TextReveal>
              <TextReveal delay={0.14}>
                <p className="mt-4 max-w-[40ch] text-sm leading-relaxed text-white/95 md:mt-5 md:text-base">
                  Cleaner water, from the first pour, with Blu filters made for everyday drinking.
                </p>
              </TextReveal>

              <ul className="mt-8 flex items-start gap-0 md:mt-10">
                {cartridges.map((cart, index) => (
                  <motion.li
                    key={cart.id}
                    className={`flex flex-1 flex-col items-center px-1.5 text-center sm:px-3 ${
                      index > 0 ? "border-l border-white/20" : ""
                    }`}
                    initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: reduceMotion ? 0 : 0.1 + index * 0.06 }}
                  >
                    <div className="relative flex h-20 w-14 items-center justify-center sm:h-24 sm:w-16">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cart.image}
                        alt={`${cart.label} cartridge`}
                        className="max-h-full max-w-full object-contain drop-shadow-lg"
                        loading="lazy"
                      />
                    </div>
                    <p className="mt-3 text-[0.68rem] font-semibold tracking-[0.12em] text-blu-pale">
                      {cart.label}
                    </p>
                    <p className="mt-1 text-[0.62rem] leading-snug text-white/80 sm:text-xs">
                      {cart.hint}
                    </p>
                  </motion.li>
                ))}
              </ul>

              <TextReveal delay={0.24}>
                <div className="mt-7 md:mt-10">
                  <PrimaryButton
                    href="/shop?category=filters"
                    variant="light"
                    size="md"
                    arrow
                    className="md:!px-7 md:!py-3.5 md:!text-[0.95rem]"
                  >
                    Explore Filters
                  </PrimaryButton>
                </div>
              </TextReveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
