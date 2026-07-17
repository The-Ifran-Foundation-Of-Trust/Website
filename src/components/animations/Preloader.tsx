"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

export function Preloader() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Total sequence takes ~4.5 seconds now
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 4500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isLoading && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden pointer-events-none">
          
          {/* Left Glass Curtain */}
          <motion.div 
            className="absolute top-0 bottom-0 left-0 w-1/2 bg-[#030014]/95 backdrop-blur-3xl border-r border-indigo-500/30 z-10"
            initial={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 1.2, delay: 3.5, ease: [0.76, 0, 0.24, 1] }}
          >
            {/* Cinematic Grid Pattern fading in on the curtains */}
            <motion.div 
              className="absolute inset-0 opacity-0"
              style={{
                backgroundImage: `linear-gradient(rgba(99, 102, 241, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(99, 102, 241, 0.05) 1px, transparent 1px)`,
                backgroundSize: '40px 40px'
              }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1 }}
            />
          </motion.div>
          
          {/* Right Glass Curtain */}
          <motion.div 
            className="absolute top-0 bottom-0 right-0 w-1/2 bg-[#030014]/95 backdrop-blur-3xl border-l border-indigo-500/30 z-10"
            initial={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 1.2, delay: 3.5, ease: [0.76, 0, 0.24, 1] }}
          >
            {/* Cinematic Grid Pattern fading in on the curtains */}
            <motion.div 
              className="absolute inset-0 opacity-0"
              style={{
                backgroundImage: `linear-gradient(rgba(99, 102, 241, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(99, 102, 241, 0.05) 1px, transparent 1px)`,
                backgroundSize: '40px 40px',
                backgroundPosition: '-20px 0' // offset to match left
              }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1 }}
            />
          </motion.div>
          
          {/* Content Wrapper (Fades and zooms out before curtains open) */}
          <motion.div
            className="relative z-20 flex flex-col items-center justify-center"
            initial={{ opacity: 1, scale: 1 }}
            animate={{ opacity: [1, 1, 0], scale: [1, 1, 40] }}
            transition={{ duration: 1.5, times: [0, 0.7, 1], delay: 2.8, ease: "easeInOut" }}
          >
            {/* 1. TIFT Animated Logo / Icon */}
            <motion.div
              className="w-20 h-20 mb-6 flex items-center justify-center relative"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 1.2, type: "spring", bounce: 0.5 }}
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 to-cyan-400 rounded-xl blur-xl opacity-50 animate-pulse" />
              <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.5)]">
                <span className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-cyan-200">T</span>
              </div>
            </motion.div>

            {/* 2. TIFT Main Text */}
            <motion.h1 
              className="text-7xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-br from-indigo-100 via-purple-300 to-cyan-400 tracking-[0.2em] ml-[0.2em]"
              initial={{ opacity: 0, filter: "blur(20px)", y: 20 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              transition={{ duration: 1, delay: 0.8, ease: "easeOut" }}
              style={{
                textShadow: "0 0 80px rgba(168, 85, 247, 0.4)"
              }}
            >
              TIFT
            </motion.h1>

            {/* 3. Subtext scanning in */}
            <motion.div
              className="mt-6 flex items-center space-x-4 overflow-hidden"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "auto", opacity: 1 }}
              transition={{ duration: 1, delay: 1.6, ease: "circOut" }}
            >
              <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-cyan-500" />
              <p className="text-cyan-400 font-mono text-sm md:text-base tracking-[0.5em] uppercase whitespace-nowrap drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]">
                Core Systems Initialized
              </p>
              <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-cyan-500" />
            </motion.div>

            {/* A shockwave ring expanding when text hits */}
            <motion.div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full border-2 border-indigo-500/50"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: [0.5, 4, 8], opacity: [0, 0.8, 0] }}
              transition={{ duration: 2, delay: 0.8, ease: "easeOut" }}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
