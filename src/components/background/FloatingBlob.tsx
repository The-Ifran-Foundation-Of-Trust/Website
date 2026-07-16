"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface FloatingBlobProps {
  className?: string;
  delay?: number;
  duration?: number;
}

export function FloatingBlob({
  className,
  delay = 0,
  duration = 20,
}: FloatingBlobProps) {
  return (
    <motion.div
      className={cn(
        "absolute rounded-full mix-blend-multiply filter blur-3xl",
        className
      )}
      animate={{
        scale: [1, 1.08, 1],
        rotate: [0, 10, 0],
        x: [0, 30, 0],
        y: [0, -25, 0],
        opacity: [0.25, 0.35, 0.25],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
    />
  );
}
