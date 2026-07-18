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
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-white/40 backdrop-blur-3xl"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
        >
          {/* Moving liquid glass background orbs */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none mix-blend-multiply opacity-60">
             <motion.div 
               animate={{ x: [0, 100, 0], y: [0, -50, 0] }}
               transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
               className="absolute top-1/4 left-1/4 w-[30rem] h-[30rem] bg-blue-200 rounded-full blur-[100px]" 
             />
             <motion.div 
               animate={{ x: [0, -100, 0], y: [0, 50, 0] }}
               transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
               className="absolute bottom-1/4 right-1/4 w-[30rem] h-[30rem] bg-purple-200 rounded-full blur-[100px]" 
             />
             <motion.div 
               animate={{ x: [-50, 50, -50], y: [50, -50, 50] }}
               transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
               className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[40rem] bg-cyan-100 rounded-full blur-[120px]" 
             />
          </div>

          <div className="relative z-10 flex flex-col items-center">
            {/* Logo */}
            <motion.div
              className="w-28 h-28 mb-8 flex items-center justify-center relative"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, type: "spring", bounce: 0.5 }}
            >
              <div className="absolute inset-0 bg-blue-500 rounded-3xl blur-xl opacity-30 animate-pulse" />
              <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl relative z-10 border border-white/20">
                <span className="text-6xl font-black text-white tracking-tighter">T</span>
              </div>
            </motion.div>

            {/* Title */}
            <motion.h1 
              className="text-2xl md:text-3xl font-black text-slate-800 tracking-widest mb-10 text-center"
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
                  className="w-4 h-4 bg-blue-600 rounded-full shadow-lg shadow-blue-500/30"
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
