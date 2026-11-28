"use client";

import { motion, useReducedMotion } from "framer-motion";
import { TextReveal } from "@/lib/rde";

const benefits = [
  { label: "Healthier Living", icon: "leaf" as const, hint: "Cleaner air & water" },
  { label: "More Comfort", icon: "bolt" as const, hint: "Quiet everyday ease" },
  { label: "A Cleaner Home", icon: "home" as const, hint: "Systems that care" },
  { label: "Premium Design", icon: "gem" as const, hint: "Made to belong" },
];

export function BrandBenefits() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative -mt-px bg-[#edf3f7]">
      <div className="blu-container-wide">
        <TextReveal>
          <ul className="grid grid-cols-2 md:grid-cols-4">
            {benefits.map((b, index) => (
              <motion.li
                key={b.label}
                className={`group relative flex cursor-default items-center justify-center gap-3 px-4 py-8 md:gap-4 md:py-10 ${
                  index > 0 ? "md:border-l md:border-blu-deep/10" : ""
                } ${index % 2 === 1 ? "border-l border-blu-deep/10 md:border-l" : ""} ${
                  index > 1 ? "border-t border-blu-deep/10 md:border-t-0" : ""
                }`}
                initial={reduceMotion ? "rest" : "hidden"}
                whileInView="rest"
                viewport={{ once: true, amount: 0.45 }}
                whileHover={reduceMotion ? undefined : "hover"}
                whileTap={reduceMotion ? undefined : "tap"}
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  rest: {
                    opacity: 1,
                    y: 0,
                    transition: {
                      delay: reduceMotion ? 0 : index * 0.06,
                      duration: 0.4,
                      ease: [0.22, 1, 0.36, 1],
                    },
                  },
                  hover: { y: -2 },
                  tap: { scale: 0.985 },
                }}
              >
                <motion.div
                  className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#d7e5ee] text-blu-deep"
                  variants={{
                    rest: { scale: 1, backgroundColor: "rgba(215,229,238,1)" },
                    hover: {
                      scale: 1.08,
                      backgroundColor: "rgba(8,84,108,0.16)",
                      transition: { type: "spring", stiffness: 380, damping: 22 },
                    },
                    tap: { scale: 0.96 },
                  }}
                >
                  <motion.span
                    className="pointer-events-none absolute inset-0 rounded-full border border-blu-teal/35"
                    aria-hidden
                    variants={{
                      rest: { opacity: 0, scale: 0.9 },
                      hover: {
                        opacity: [0.55, 0],
                        scale: 1.4,
                        transition: { duration: 0.85, ease: "easeOut" },
                      },
                      tap: { opacity: 0.25, scale: 1.1 },
                    }}
                  />
                  <BenefitIcon type={b.icon} />
                </motion.div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-blu-deep md:text-[0.95rem]">{b.label}</p>
                  <p className="mt-0.5 text-[0.7rem] text-blu-deep/50 md:text-xs">{b.hint}</p>
                </div>
              </motion.li>
            ))}
          </ul>
        </TextReveal>
      </div>
    </section>
  );
}

function BenefitIcon({ type }: { type: "leaf" | "bolt" | "home" | "gem" }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": true as const,
  };

  if (type === "leaf") {
    return (
      <motion.svg
        {...common}
        variants={{
          rest: { rotate: 0, y: 0 },
          hover: {
            rotate: [0, -4, 5, 0],
            y: [0, -1, 0],
            transition: { duration: 0.7, ease: "easeInOut" },
          },
          tap: { scale: 0.92 },
        }}
      >
        <path
          d="M5 14c4-8 12-10 14-10-1 8-4 14-10 14-2.5 0-4-1.7-4-4Z"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <motion.path
          d="M9 15c2-2 4.5-4 8-6"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          variants={{
            rest: { pathLength: 0.55, opacity: 0.85 },
            hover: { pathLength: 1, opacity: 1, transition: { duration: 0.4 } },
            tap: { pathLength: 1 },
          }}
        />
      </motion.svg>
    );
  }

  if (type === "bolt") {
    return (
      <motion.svg
        {...common}
        variants={{
          rest: { scale: 1, rotate: 0 },
          hover: {
            scale: [1, 1.14, 1],
            rotate: [0, -8, 0],
            transition: { duration: 0.45 },
          },
          tap: { scale: 0.9 },
        }}
      >
        <path
          d="M13 3 6 13h5l-1 8 8-11h-5l0-7Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </motion.svg>
    );
  }

  if (type === "home") {
    return (
      <motion.svg
        {...common}
        variants={{
          rest: { y: 0 },
          hover: {
            y: [0, -2, 0],
            transition: { duration: 0.5, ease: "easeInOut" },
          },
          tap: { y: 1, scale: 0.94 },
        }}
      >
        <path
          d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-8.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </motion.svg>
    );
  }

  return (
    <motion.svg
      {...common}
      variants={{
        rest: { rotate: 0, scale: 1 },
        hover: {
          rotate: 16,
          scale: 1.1,
          transition: { type: "spring", stiffness: 320, damping: 16 },
        },
        tap: { rotate: 8, scale: 0.94 },
      }}
    >
      <path
        d="M12 3 16 9l4 1-3 5 1 6-6-3-6 3 1-6-3-5 4-1 4-6Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </motion.svg>
  );
}
