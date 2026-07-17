"use client";

import { motion } from "framer-motion";

export function DecorativeCloud() {
  return (
    <div className="hidden md:block absolute inset-0 overflow-hidden pointer-events-none z-0">
      <motion.div
        className="absolute w-[600px] h-[400px] rounded-full blur-[100px] mix-blend-multiply"
        style={{
          background: "radial-gradient(circle, rgba(16,185,129,0.8) 0%, rgba(52,211,153,0.4) 50%, rgba(255,255,255,0) 70%)",
        }}
        initial={{ 
          x: "-20vw", 
          y: "-20vh",
          rotate: 0,
          scale: 1,
        }}
        animate={{
          x: ["-20vw", "30vw", "-20vw"],
          y: ["-20vh", "20vh", "-20vh"],
          rotate: [0, 90, 0],
          scale: [1, 1.3, 1],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className="absolute w-[500px] h-[500px] rounded-full blur-[120px] mix-blend-multiply"
        style={{
          background: "radial-gradient(circle, rgba(6,78,59,0.7) 0%, rgba(5,150,105,0.3) 50%, rgba(255,255,255,0) 70%)",
        }}
        initial={{ 
          x: "10vw", 
          y: "30vh",
          rotate: 0,
        }}
        animate={{
          x: ["10vw", "-10vw", "10vw"],
          y: ["30vh", "10vh", "30vh"],
          rotate: [0, -90, 0],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </div>
  );
}
