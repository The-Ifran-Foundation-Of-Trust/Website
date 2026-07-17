"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

export function Preloader() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Total sequence takes ~2.8 seconds
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isLoading && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden pointer-events-none">
          {/* Top Glass Curtain */}
          <motion.div 
            className="absolute top-0 left-0 right-0 h-1/2 bg-[#050014]/90 backdrop-blur-3xl border-b border-indigo-500/20"
            initial={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 1.2, delay: 1.8, ease: [0.76, 0, 0.24, 1] }}
          />
          
          {/* Bottom Glass Curtain */}
          <motion.div 
            className="absolute bottom-0 left-0 right-0 h-1/2 bg-[#050014]/90 backdrop-blur-3xl border-t border-indigo-500/20"
            initial={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 1.2, delay: 1.8, ease: [0.76, 0, 0.24, 1] }}
          />
          
          {/* TIFT Masterpiece Reveal Text */}
          <motion.div
            className="relative z-10 flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ 
              opacity: [0, 1, 1, 0],
              scale: [0.5, 1, 1.1, 80], // Massive 80x zoom past camera
              filter: ["blur(20px)", "blur(0px)", "blur(0px)", "blur(10px)"]
            }}
            transition={{ 
              duration: 2.2, 
              times: [0, 0.3, 0.7, 1], // Fade in (0-0.3), Hold (0.3-0.7), Zoom out (0.7-1)
              ease: "easeInOut" 
            }}
          >
            <h1 
              className="text-7xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-br from-indigo-300 via-purple-500 to-cyan-400 tracking-tighter"
              style={{
                textShadow: "0 0 80px rgba(168, 85, 247, 0.8), 0 0 20px rgba(168, 85, 247, 0.4)"
              }}
            >
              TIFT
            </h1>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
