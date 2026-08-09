"use client";

import { motion, useReducedMotion } from "framer-motion";

export function BorderFlames() {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[90] pointer-events-none overflow-hidden">
      {/* Left Flame */}
      <motion.div
        className="absolute left-0 w-[2px] md:w-1 h-[40vh] bg-gradient-to-t from-transparent via-purple-500 to-transparent blur-[4px] opacity-80"
        initial={{ y: "100vh" }}
        animate={{ y: "-60vh" }}
        transition={{
          duration: 2.5,
          ease: "easeInOut",
          repeat: Infinity,
          repeatDelay: 7.5,
        }}
        style={{
          boxShadow: "0 0 30px 10px rgba(168, 85, 247, 0.8), 0 0 10px 2px rgba(168, 85, 247, 0.5)"
        }}
      />

      {/* Right Flame */}
      <motion.div
        className="absolute right-0 w-[2px] md:w-1 h-[40vh] bg-gradient-to-t from-transparent via-blue-500 to-transparent blur-[4px] opacity-80"
        initial={{ y: "100vh" }}
        animate={{ y: "-60vh" }}
        transition={{
          duration: 2.5,
          ease: "easeInOut",
          repeat: Infinity,
          repeatDelay: 7.5,
        }}
        style={{
          boxShadow: "0 0 30px 10px rgba(59, 130, 246, 0.8), 0 0 10px 2px rgba(59, 130, 246, 0.5)"
        }}
      />
    </div>
  );
}
