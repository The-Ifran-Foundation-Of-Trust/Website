"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import Image from "next/image";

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
    // Progress animation
    const duration = 3500; // 3.5 seconds
    const interval = 50;
    const steps = duration / interval;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      const newProgress = Math.min(Math.round((currentStep / steps) * 100), 100);
      
      // Add slight easing to progress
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

    // Messages rotation
    const messageInterval = setInterval(() => {
      setMessageIndex((prev) => Math.min(prev + 1, messages.length - 1));
    }, duration / messages.length);

    return () => {
      clearInterval(timer);
      clearInterval(messageInterval);
    };
  }, [router, destination, onComplete]);

  // Determine background image
  let bgImage = "/bgs/teacher_bg.jpg";
  if (isAdmin) bgImage = "/bgs/admin_bg.jpeg";
  else if (isStudent) bgImage = "/bgs/student_bg.jpeg";
  else if (isLibrary) bgImage = "/bgs/library_studentbg.jpg";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-black/60 backdrop-blur-sm"
    >
      {/* Role Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src={bgImage}
          alt={`${roleName} Background`}
          fill
          className="object-cover opacity-30 mix-blend-luminosity scale-105 animate-pulse"
          priority
        />
        <motion.div
          className="absolute -top-1/4 -left-1/4 w-[150%] h-[150%] bg-gradient-to-br from-emerald-900/40 via-emerald-800/20 to-transparent mix-blend-overlay"
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute top-0 right-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay"
        />
      </div>

      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center justify-center p-12 text-center"
      >
        <div className="relative w-80 h-32 md:w-96 md:h-40 mb-6">
          <Image
            src="/bgs/welcome2.png"
            alt="Welcome"
            fill
            className="object-contain drop-shadow-2xl brightness-110 contrast-125"
            priority
          />
        </div>
        
        {isAdmin ? (
          <h2 className="text-xl text-emerald-100/90 font-light mb-12">
            Preparing Administrator Workspace...
          </h2>
        ) : (
          <h2 className="text-2xl font-light tracking-tight text-white mb-12 capitalize">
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
              className="text-emerald-100/70 text-lg font-light tracking-wide"
            >
              {messages[messageIndex]}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Progress Display */}
        <div className="flex flex-col items-center space-y-4 w-64">
          <div className="text-4xl font-extralight text-white tabular-nums tracking-tighter drop-shadow-lg">
            {progress}%
          </div>
          
          <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden shadow-inner">
            <motion.div 
              className="h-full bg-emerald-400 rounded-full shadow-[0_0_10px_rgba(52,211,153,0.7)]"
              style={{ width: `${progress}%` }}
              layout
            />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
