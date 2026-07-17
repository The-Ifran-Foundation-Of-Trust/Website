"use client";

import { motion } from "framer-motion";

export function TopRightAbstract() {
  return (
    <div className="hidden md:block absolute top-0 right-0 w-[500px] h-[500px] overflow-hidden pointer-events-none z-0">
      <motion.div
        className="absolute top-[-100px] right-[-100px] w-[400px] h-[400px] rounded-[40%_60%_70%_30%/40%_50%_60%_50%] blur-[40px] mix-blend-multiply opacity-50"
        style={{
          background: "linear-gradient(45deg, rgba(59,130,246,0.8), rgba(16,185,129,0.8))",
        }}
        animate={{
          rotate: [0, 360],
          scale: [1, 1.1, 0.9, 1],
          borderRadius: [
            "40% 60% 70% 30% / 40% 50% 60% 50%",
            "60% 40% 30% 70% / 50% 60% 40% 50%",
            "40% 60% 70% 30% / 40% 50% 60% 50%",
          ],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear",
        }}
      />
      <motion.div
        className="absolute top-[50px] right-[50px] w-[250px] h-[250px] rounded-[60%_40%_30%_70%/50%_60%_40%_50%] blur-[30px] mix-blend-multiply opacity-60"
        style={{
          background: "linear-gradient(135deg, rgba(236,72,153,0.6), rgba(139,92,246,0.6))",
        }}
        animate={{
          rotate: [360, 0],
          scale: [0.9, 1.2, 1],
          borderRadius: [
            "60% 40% 30% 70% / 50% 60% 40% 50%",
            "40% 60% 70% 30% / 40% 50% 60% 50%",
            "60% 40% 30% 70% / 50% 60% 40% 50%",
          ],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "linear",
        }}
      />
    </div>
  );
}
