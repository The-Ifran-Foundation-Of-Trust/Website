"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

export function LightPreloader() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 5 seconds loading animation
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-white/70 dark:bg-[#030712]/95 backdrop-blur-3xl transition-colors duration-300"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
        >
          {/* Moving liquid glass background orbs */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none mix-blend-multiply dark:mix-blend-screen opacity-50 dark:opacity-20">
             <motion.div 
               animate={{ x: [0, 100, 0], y: [0, -50, 0] }}
               transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
               className="absolute top-1/4 left-1/4 w-[30rem] h-[30rem] bg-emerald-200 dark:bg-emerald-900 rounded-full blur-[100px]" 
             />
             <motion.div 
               animate={{ x: [0, -100, 0], y: [0, 50, 0] }}
               transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
               className="absolute bottom-1/4 right-1/4 w-[30rem] h-[30rem] bg-teal-200 dark:bg-teal-900 rounded-full blur-[100px]" 
             />
             <motion.div 
               animate={{ x: [-50, 50, -50], y: [50, -50, 50] }}
               transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
               className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[40rem] bg-cyan-100 dark:bg-emerald-950 rounded-full blur-[120px]" 
             />
          </div>

          <div className="relative z-10 flex flex-col items-center">
            {/* Logo */}
            <motion.div
              className="w-40 h-40 mb-8 relative flex items-center justify-center"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, type: "spring", bounce: 0.5 }}
            >
              <div className="absolute inset-0 bg-emerald-500 rounded-full blur-2xl opacity-20 animate-pulse" />
              <img 
                src="/tift_logo.png" 
                alt="TIFT Logo" 
                className="w-full h-full object-contain relative z-10 drop-shadow-2xl"
              />
            </motion.div>

            {/* Title */}
            <motion.h1 
              className="text-2xl md:text-3xl font-black text-slate-800 dark:text-white tracking-widest mb-10 text-center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
            >
              TIFT MANAGEMENT WEBSITE
            </motion.h1>

            {/* 3 Circles Loading */}
            <div className="flex space-x-3">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-4 h-4 bg-emerald-600 dark:bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/30"
                  animate={{ y: [0, -15, 0], scale: [1, 1.1, 1] }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    delay: i * 0.2,
                    ease: "easeInOut"
                  }}
                />
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
