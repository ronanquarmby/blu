"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "light" | "light-outline";

const styles: Record<Variant, string> = {
  primary: "bg-blu-teal text-white hover:bg-blu-deep border border-transparent",
  secondary:
    "bg-transparent text-blu-deep border border-blu-deep/25 hover:border-blu-deep hover:bg-blu-deep/5",
  ghost: "bg-transparent text-blu-deep hover:bg-blu-deep/5 border border-transparent",
  light: "bg-white text-blu-deep border border-transparent hover:bg-blu-pale",
  "light-outline":
    "bg-white/10 text-white border border-white/35 hover:bg-white hover:text-blu-deep backdrop-blur-sm",
};

type Common = {
  children: ReactNode;
  className?: string;
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  pill?: boolean;
  arrow?: boolean;
};

const sizes = {
  sm: "px-4 py-2 text-sm",
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-[0.95rem]",
};

const MotionLink = motion.create(Link);

type PrimaryButtonProps = Common &
  Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "onAnimationStart" | "onAnimationEnd" | "onDrag" | "onDragStart" | "onDragEnd"
  > & {
    href?: string;
  };

export function PrimaryButton({
  children,
  className = "",
  variant = "primary",
  size = "md",
  pill = true,
  arrow = false,
  href,
  ...props
}: PrimaryButtonProps) {
  const reduceMotion = useReducedMotion();
  const radius = pill ? "rounded-full" : "rounded-[var(--rde-radius)]";
  const cls = `relative inline-flex items-center justify-center gap-2 overflow-hidden ${radius} font-medium disabled:opacity-50 disabled:pointer-events-none ${styles[variant]} ${sizes[size]} ${className}`;

  const hoverMotion = reduceMotion
    ? undefined
    : { scale: 1.03, y: -1 };
  const tapMotion = reduceMotion ? undefined : { scale: 0.97 };

  const content = (
    <>
      <span className="relative z-[1]">{children}</span>
      {arrow ? (
        <motion.span
          className="relative z-[1] inline-block"
          aria-hidden
          initial={false}
          variants={{
            rest: { x: 0 },
            hover: { x: 4 },
            tap: { x: 2 },
          }}
          transition={{ type: "spring", stiffness: 420, damping: 28 }}
        >
          →
        </motion.span>
      ) : null}
      {!reduceMotion && (
        <motion.span
          className="pointer-events-none absolute inset-y-0 left-0 z-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent"
          aria-hidden
          variants={{
            rest: { x: "-120%", opacity: 0 },
            hover: { x: "220%", opacity: 1 },
            tap: { x: "220%", opacity: 0.4 },
          }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        />
      )}
    </>
  );

  if (href) {
    return (
      <MotionLink
        href={href}
        className={cls}
        onClick={props.onClick as never}
        initial="rest"
        whileHover="hover"
        whileTap="tap"
        animate="rest"
        variants={{
          rest: { scale: 1, y: 0 },
          hover: hoverMotion ?? { scale: 1, y: 0 },
          tap: tapMotion ?? { scale: 1 },
        }}
        transition={{ type: "spring", stiffness: 420, damping: 28 }}
      >
        {content}
      </MotionLink>
    );
  }

  return (
    <motion.button
      className={cls}
      {...props}
      initial="rest"
      whileHover="hover"
      whileTap="tap"
      animate="rest"
      variants={{
        rest: { scale: 1, y: 0 },
        hover: hoverMotion ?? { scale: 1, y: 0 },
        tap: tapMotion ?? { scale: 1 },
      }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
    >
      {content}
    </motion.button>
  );
}
