"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Dancing_Script } from 'next/font/google';

const dancingScript = Dancing_Script({ subsets: ['latin'] });

const DEFAULT_MESSAGES = [
  "Preparing your workspace...",
  "Loading attendance records...",
  "Setting up your dashboard...",
  "Almost ready...",
  "Welcome!"
];

const ADMIN_MESSAGES = [
  "Preparing dashboard...",
  "Loading analytics...",
  "Loading teachers...",
  "Loading students...",
  "Syncing workspace...",
  "Almost ready..."
];

interface LoadingScreenProps {
  onComplete?: () => void;
  destination?: string;
  roleName?: string;
}

export function LoadingScreen({ onComplete, destination = "/dashboard", roleName = "Teacher" }: LoadingScreenProps) {
  const isAdmin = roleName.toLowerCase() === "admin";
  const isStudent = roleName.toLowerCase() === "student";
  const isLibrary = roleName.toLowerCase() === "library";
  
  const messages = isAdmin ? ADMIN_MESSAGES : DEFAULT_MESSAGES;
  const [progress, setProgress] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const duration = 3500;
    const interval = 50;
    const steps = duration / interval;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      const newProgress = Math.min(Math.round((currentStep / steps) * 100), 100);
      setProgress(newProgress);

      if (currentStep >= steps) {
        clearInterval(timer);
        setTimeout(() => {
          if (onComplete) {
            onComplete();
          } else {
            router.push(destination);
          }
        }, 300);
      }
    }, interval);

    const messageInterval = setInterval(() => {
      setMessageIndex((prev) => Math.min(prev + 1, messages.length - 1));
    }, duration / messages.length);

    return () => {
      clearInterval(timer);
      clearInterval(messageInterval);
    };
  }, [router, destination, onComplete]);

  // Determine colors based on role
  let blob1Color = "rgba(139,92,246,0.6)"; // Teacher purple
  let blob2Color = "rgba(236,72,153,0.5)"; // Teacher pink
  let gradientText = "from-purple-400 via-fuchsia-300 to-pink-500";

  if (isAdmin) {
    blob1Color = "rgba(16,185,129,0.5)"; // Admin emerald
    blob2Color = "rgba(6,182,212,0.5)"; // Admin cyan
    gradientText = "from-emerald-400 via-teal-300 to-cyan-500";
  } else if (isStudent) {
    blob1Color = "rgba(59,130,246,0.5)"; // Student blue
    blob2Color = "rgba(147,197,253,0.5)"; // Student light blue
    gradientText = "from-blue-400 via-indigo-300 to-sky-400";
  } else if (isLibrary) {
    blob1Color = "rgba(249,115,22,0.5)"; // Library orange
    blob2Color = "rgba(252,211,77,0.5)"; // Library amber
    gradientText = "from-orange-400 via-amber-300 to-yellow-500";
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-black/40 backdrop-blur-3xl"
    >
      {/* Liquid UI Background Blobs */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-[20%] left-[20%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] rounded-full blur-[100px] mix-blend-screen"
          style={{ backgroundColor: blob1Color }}
          animate={{
            x: [0, 100, -50, 0],
            y: [0, -100, 50, 0],
            scale: [1, 1.2, 0.9, 1],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-[20%] right-[20%] w-[60vw] h-[60vw] max-w-[700px] max-h-[700px] rounded-full blur-[120px] mix-blend-screen"
          style={{ backgroundColor: blob2Color }}
          animate={{
            x: [0, -120, 60, 0],
            y: [0, 80, -80, 0],
            scale: [1, 1.3, 0.8, 1],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
      </div>

      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center justify-center p-12 text-center"
      >
        <motion.h1 
          className={`text-7xl md:text-9xl mb-6 bg-clip-text text-transparent bg-gradient-to-r ${gradientText} animate-gradient bg-[length:200%_auto] ${dancingScript.className}`}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          style={{ textShadow: "0 4px 30px rgba(255,255,255,0.1)" }}
        >
          Welcome
        </motion.h1>
        
        {isAdmin ? (
          <h2 className="text-xl text-white/90 font-light mb-12 tracking-wide">
            Preparing Administrator Workspace...
          </h2>
        ) : (
          <h2 className="text-2xl font-light tracking-wide text-white/90 mb-12 capitalize">
            {roleName} Portal
          </h2>
        )}
        
        <div className="h-8 mb-12">
          <AnimatePresence mode="wait">
            <motion.p
              key={messageIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="text-white/70 text-lg font-light tracking-widest uppercase text-sm"
            >
              {messages[messageIndex]}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Liquid Progress Display */}
        <div className="flex flex-col items-center space-y-6 w-72">
          <div className="text-5xl font-thin text-white tabular-nums tracking-tighter drop-shadow-2xl">
            {progress}%
          </div>
          
          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden shadow-inner backdrop-blur-md border border-white/10 relative">
            <motion.div 
              className={`h-full bg-gradient-to-r ${gradientText} rounded-full`}
              style={{ width: `${progress}%`, backgroundSize: "200% auto" }}
              animate={{ backgroundPosition: ["0% center", "200% center"] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              layout
            />
            {/* Glossy overlay */}
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-white/40 rounded-t-full" />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
