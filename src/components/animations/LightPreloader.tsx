"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import Image from "next/image";

export function LightPreloader() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Fast loading buffer duration (750ms) per user request
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 750);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          key="landing-preloader"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-50/95 dark:bg-[#030712]/95 backdrop-blur-xl transition-colors duration-200 pointer-events-auto"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          {/* Subtle Ambient Emerald Glow */}
          <div
            className="absolute w-64 h-64 bg-emerald-500/10 dark:bg-emerald-500/15 rounded-full blur-3xl pointer-events-none"
            aria-hidden="true"
          />

          {/* Centered TIFT Logo */}
          <motion.div
            className="relative z-10 w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center select-none"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <Image
              src="/tift_logo.png"
              alt="TIFT Logo"
              width={112}
              height={112}
              className="w-full h-full object-contain drop-shadow-md"
              style={{ width: "auto", height: "auto" }}
              priority
            />
          </motion.div>

          {/* 3 Dots Loading Buffer Animation */}
          <div className="relative z-10 flex items-center space-x-2 mt-6" aria-label="Loading...">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-2.5 h-2.5 bg-emerald-500 dark:bg-emerald-400 rounded-full shadow-sm shadow-emerald-500/40"
                animate={{ y: [0, -7, 0], opacity: [0.4, 1, 0.4] }}
                transition={{
                  duration: 0.7,
                  repeat: Infinity,
                  delay: i * 0.15,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
