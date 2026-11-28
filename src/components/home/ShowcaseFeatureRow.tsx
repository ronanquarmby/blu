"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export type ShowcaseFeature = {
  id: string;
  label: string;
  icon: ReactNode;
};

export function ShowcaseFeatureRow({ features }: { features: ShowcaseFeature[] }) {
  const reduceMotion = useReducedMotion();

  return (
    <ul className="mt-7 flex items-start gap-0 md:mt-10">
      {features.map((feature, index) => (
        <motion.li
          key={feature.id}
          className={`flex flex-1 cursor-default flex-col items-center px-1.5 text-center sm:px-3 ${
            index > 0 ? "border-l border-white/20" : ""
          }`}
          initial={reduceMotion ? "rest" : "hidden"}
          whileInView="rest"
          viewport={{ once: true, amount: 0.6 }}
          whileHover={reduceMotion ? undefined : "hover"}
          whileTap={reduceMotion ? undefined : "tap"}
          variants={{
            hidden: { opacity: 0, y: 10 },
            rest: {
              opacity: 1,
              y: 0,
              transition: {
                delay: reduceMotion ? 0 : index * 0.07,
                duration: 0.4,
                ease: [0.22, 1, 0.36, 1],
              },
            },
            hover: { y: -3 },
            tap: { scale: 0.97 },
          }}
        >
          <motion.div
            className="relative flex h-9 w-9 items-center justify-center text-blu-pale md:h-11 md:w-11"
            variants={{
              rest: { scale: 1 },
              hover: {
                scale: 1.12,
                transition: { type: "spring", stiffness: 380, damping: 20 },
              },
              tap: { scale: 0.94 },
            }}
          >
            <motion.span
              className="pointer-events-none absolute inset-0 rounded-full border border-blu-pale/40"
              aria-hidden
              variants={{
                rest: { opacity: 0, scale: 0.75 },
                hover: {
                  opacity: [0.6, 0],
                  scale: 1.45,
                  transition: { duration: 0.85, ease: "easeOut" },
                },
                tap: { opacity: 0.3, scale: 1.1 },
              }}
            />
            <motion.span className="relative z-[1] inline-flex [&_svg]:block" variants={{ rest: {}, hover: {}, tap: {} }}>
              {feature.icon}
            </motion.span>
          </motion.div>
          <motion.p
            className="mt-2 text-[0.62rem] leading-snug text-white/90 sm:text-xs"
            variants={{
              rest: { opacity: 0.9 },
              hover: { opacity: 1 },
              tap: { opacity: 1 },
            }}
          >
            {feature.label}
          </motion.p>
        </motion.li>
      ))}
    </ul>
  );
}

const svgCommon = {
  width: 26,
  height: 26,
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": true as const,
};

export const waterShowcaseFeatures: ShowcaseFeature[] = [
  {
    id: "boil",
    label: "Boiling Water",
    icon: (
      <motion.svg
        {...svgCommon}
        variants={{
          rest: { y: 0, scale: 1 },
          hover: {
            y: [0, -2, 0],
            scale: [1, 1.08, 1],
            transition: { duration: 0.55, ease: "easeInOut" },
          },
          tap: { scale: 0.92 },
        }}
      >
        <motion.path
          d="M9 5.5c0.4-0.8 0.4-1.4 0-2.1"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          variants={{
            rest: { opacity: 0, y: 2 },
            hover: {
              opacity: [0, 1, 0],
              y: [2, -2],
              transition: { duration: 0.9, repeat: Infinity, ease: "easeOut" },
            },
            tap: { opacity: 0.6 },
          }}
        />
        <motion.path
          d="M15 5c0.4-0.8 0.4-1.5 0-2.3"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          variants={{
            rest: { opacity: 0, y: 2 },
            hover: {
              opacity: [0, 1, 0],
              y: [2, -3],
              transition: {
                duration: 1,
                delay: 0.15,
                repeat: Infinity,
                ease: "easeOut",
              },
            },
            tap: { opacity: 0.5 },
          }}
        />
        <path
          d="M8 14c0 2.2 1.8 4 4 4s4-1.8 4-4c0-3-4-5-4-9 0 4-4 6-4 9Z"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <path d="M9 19h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </motion.svg>
    ),
  },
  {
    id: "cold",
    label: "Ice-Cold Water",
    icon: (
      <motion.svg
        {...svgCommon}
        variants={{
          rest: { rotate: 0 },
          hover: {
            rotate: [0, 12, -8, 0],
            transition: { duration: 0.7, ease: "easeInOut" },
          },
          tap: { rotate: 6, scale: 0.94 },
        }}
      >
        <path
          d="M12 3v18M4.8 7.5l14.4 9M19.2 7.5l-14.4 9"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M12 8.5l2.2-1.2M12 8.5l-2.2-1.2M12 15.5l2.2 1.2M12 15.5l-2.2 1.2"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </motion.svg>
    ),
  },
  {
    id: "sparkle",
    label: "Sparkling Water",
    icon: (
      <motion.svg
        {...svgCommon}
        variants={{
          rest: { scale: 1 },
          hover: {
            scale: 1.08,
            transition: { type: "spring", stiffness: 320, damping: 16 },
          },
          tap: { scale: 0.92 },
        }}
      >
        {[
          { cx: 8, cy: 9, r: 1.1, d: 0 },
          { cx: 13, cy: 6.5, r: 0.9, d: 0.05 },
          { cx: 16.5, cy: 11, r: 1.15, d: 0.1 },
          { cx: 10, cy: 14, r: 1, d: 0.08 },
          { cx: 14.5, cy: 16.5, r: 0.85, d: 0.12 },
        ].map((dot) => (
          <motion.circle
            key={`${dot.cx}-${dot.cy}`}
            cx={dot.cx}
            cy={dot.cy}
            r={dot.r}
            fill="currentColor"
            variants={{
              rest: { opacity: 0.85, y: 0 },
              hover: {
                opacity: [0.55, 1, 0.55],
                y: [0, -1.5, 0],
                transition: {
                  duration: 1.1,
                  delay: dot.d,
                  repeat: Infinity,
                  ease: "easeInOut",
                },
              },
              tap: { opacity: 1 },
            }}
          />
        ))}
        <path
          d="M7 18.5c2.4-3.6 7.6-3.6 10 0"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </motion.svg>
    ),
  },
  {
    id: "ambient",
    label: "Ambient Water",
    icon: (
      <motion.svg
        {...svgCommon}
        variants={{
          rest: { y: 0, scale: 1 },
          hover: {
            y: [0, 1.5, 0],
            transition: { duration: 1.1, ease: "easeInOut" },
          },
          tap: { scale: 0.92 },
        }}
      >
        <motion.path
          d="M12 4.5c0 0-5 6.2-5 10a5 5 0 0 0 10 0c0-3.8-5-10-5-10Z"
          stroke="currentColor"
          strokeWidth="1.4"
          variants={{
            rest: { pathLength: 1 },
            hover: {
              pathLength: [0.85, 1, 0.85],
              transition: { duration: 1.4, repeat: Infinity, ease: "easeInOut" },
            },
            tap: { pathLength: 1 },
          }}
        />
        <motion.path
          d="M9.5 14.5c1.2 1 3.8 1 5 0"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          variants={{
            rest: { opacity: 0.55 },
            hover: {
              opacity: [0.35, 1, 0.35],
              transition: { duration: 1.2, repeat: Infinity, ease: "easeInOut" },
            },
            tap: { opacity: 0.8 },
          }}
        />
      </motion.svg>
    ),
  },
];

export const dehumidifierShowcaseFeatures: ShowcaseFeature[] = [
  {
    id: "humidity",
    label: "Reduces Humidity",
    icon: (
      <motion.svg
        {...svgCommon}
        variants={{
          rest: { y: 0 },
          hover: {
            y: [0, 2, 0],
            transition: { duration: 0.65, ease: "easeInOut" },
          },
          tap: { y: 1, scale: 0.94 },
        }}
      >
        <path
          d="M12 3.5c0 0-5.2 6.4-5.2 10.2a5.2 5.2 0 0 0 10.4 0C17.2 9.9 12 3.5 12 3.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <motion.circle
          cx="12"
          cy="14"
          r="2.2"
          fill="currentColor"
          fillOpacity="0.25"
          variants={{
            rest: { scale: 0.7, opacity: 0.2 },
            hover: {
              scale: [0.7, 1.15, 0.7],
              opacity: [0.2, 0.45, 0.2],
              transition: { duration: 1.2, repeat: Infinity, ease: "easeInOut" },
            },
            tap: { scale: 1, opacity: 0.4 },
          }}
        />
      </motion.svg>
    ),
  },
  {
    id: "mould",
    label: "Helps Prevent Mould",
    icon: (
      <motion.svg
        {...svgCommon}
        variants={{
          rest: { rotate: 0 },
          hover: {
            rotate: 90,
            transition: { type: "spring", stiffness: 220, damping: 18 },
          },
          tap: { rotate: 45, scale: 0.94 },
        }}
      >
        <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M12 6v12M6.5 9.5l11 5M17.5 9.5l-11 5"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </motion.svg>
    ),
  },
  {
    id: "air",
    label: "More Comfortable Air",
    icon: (
      <motion.svg
        {...svgCommon}
        variants={{
          rest: { x: 0 },
          hover: {
            x: [0, 2, 0],
            transition: { duration: 0.7, ease: "easeInOut" },
          },
          tap: { scale: 0.94 },
        }}
      >
        <motion.path
          d="M4 9h11a2.5 2.5 0 1 0 0-5H14"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          variants={{
            rest: { pathLength: 1, opacity: 0.85 },
            hover: {
              pathLength: [0.55, 1],
              opacity: 1,
              transition: { duration: 0.55 },
            },
            tap: { opacity: 1 },
          }}
        />
        <motion.path
          d="M4 12h14a2.5 2.5 0 1 1 0 5h-1"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          variants={{
            rest: { pathLength: 1, opacity: 0.85 },
            hover: {
              pathLength: [0.55, 1],
              opacity: 1,
              transition: { duration: 0.55, delay: 0.06 },
            },
            tap: { opacity: 1 },
          }}
        />
        <motion.path
          d="M4 18h8"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          variants={{
            rest: { pathLength: 1, opacity: 0.85 },
            hover: {
              pathLength: [0.4, 1],
              opacity: 1,
              transition: { duration: 0.45, delay: 0.1 },
            },
            tap: { opacity: 1 },
          }}
        />
      </motion.svg>
    ),
  },
];
