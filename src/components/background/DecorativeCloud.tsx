"use client";

import { motion } from "framer-motion";

export function DecorativeCloud() {
  return (
    <motion.div
      // Hidden on small screens (mobile), visible on medium and larger (PC)
      className="hidden md:block absolute w-[400px] h-[200px] bg-emerald-400/30 filter blur-[80px] rounded-[100%] pointer-events-none z-0"
      initial={{ 
        x: "-20vw", 
        y: "-10vh",
        scale: 0.8,
        opacity: 0.1
      }}
      animate={{
        // Move from top-left to middle, then back
        x: ["-20vw", "40vw", "-20vw"],
        y: ["-10vh", "30vh", "-10vh"],
        scale: [0.8, 1.2, 0.8],
        opacity: [0.2, 0.5, 0.2]
      }}
      transition={{
        duration: 25,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />
  );
}
