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
        "bg-primary-600 text-white hover:bg-primary-700 hover:shadow-lg shadow-primary-600/20",
      secondary:
        "bg-primary-50 text-primary-700 hover:bg-primary-100",
      outline:
        "border border-gray-200 bg-white text-gray-700 hover:border-primary-300 hover:bg-primary-50/50 hover:text-primary-700",
      ghost:
        "text-gray-500 hover:text-gray-900 hover:bg-gray-100",
      destructive:
        "bg-red-600 text-white hover:bg-red-700 hover:shadow-lg shadow-red-600/20",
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
