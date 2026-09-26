"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { motion, HTMLMotionProps } from "framer-motion";

export interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive";
  size?: "sm" | "md" | "lg" | "icon";
  children: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", className, children, ...props }, forwardedRef) => {
    const internalRef = React.useRef<HTMLButtonElement>(null);
    const [position, setPosition] = React.useState({ x: 0, y: 0 });
    const [opacity, setOpacity] = React.useState(0);

    const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!internalRef.current) return;
      const rect = internalRef.current.getBoundingClientRect();
      setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    };

    const handleRef = (node: HTMLButtonElement | null) => {
      (internalRef as React.MutableRefObject<HTMLButtonElement | null>).current = node;
      if (typeof forwardedRef === "function") {
        forwardedRef(node);
      } else if (forwardedRef) {
        (forwardedRef as React.MutableRefObject<HTMLButtonElement | null>).current = node;
      }
    };

    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-colors duration-250 ease-out rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none relative overflow-hidden group";

    const variants = {
      primary:
        "bg-emerald-600 text-white hover:bg-emerald-500 hover:shadow-lg shadow-emerald-600/25 active:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 dark:border dark:border-emerald-400/20",
      secondary:
        "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/50 dark:border dark:border-emerald-800/40",
      outline:
        "border border-gray-200 bg-white text-gray-800 hover:border-emerald-400 hover:bg-emerald-50/60 hover:text-emerald-800 dark:border-slate-700 dark:bg-[#0b1120] dark:text-slate-100 dark:hover:border-emerald-500/60 dark:hover:bg-emerald-950/30 dark:hover:text-emerald-300",
      ghost:
        "text-gray-600 hover:text-gray-900 hover:bg-gray-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/80",
      destructive:
        "bg-red-600 text-white hover:bg-red-700 hover:shadow-lg shadow-red-600/20 dark:bg-red-600 dark:hover:bg-red-500",
    };

    const sizes = {
      sm: "h-9 px-4 text-sm",
      md: "h-11 px-6 text-sm",
      lg: "h-12 px-8 text-base",
      icon: "h-10 w-10",
    };

    return (
      <motion.button
        ref={handleRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setOpacity(1)}
        onMouseLeave={() => setOpacity(0)}
        whileHover={{ scale: 1.02, y: -2 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        <div
          className="pointer-events-none absolute -inset-px transition-opacity duration-300 z-0 rounded-xl"
          style={{
            opacity,
            background: `radial-gradient(100px circle at ${position.x}px ${position.y}px, rgba(134, 239, 172, 0.4), transparent 100%)`,
          }}
        />
        <span className="relative z-10 w-full flex items-center justify-center pointer-events-none">{children}</span>
      </motion.button>
    );
  }
);
Button.displayName = "Button";
