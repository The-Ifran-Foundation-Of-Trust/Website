"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { TiftCenterLoader } from "@/components/ui/TiftCenterLoader";

interface LoadingScreenProps {
  onComplete?: () => void;
  destination?: string;
  roleName?: string;
}

export function LoadingScreen({ onComplete, destination = "/dashboard", roleName = "Teacher" }: LoadingScreenProps) {
  const router = useRouter();

  useEffect(() => {
    // Immediate clean navigation without decorative wait timers (§17, §18)
    const timer = setTimeout(() => {
      if (onComplete) {
        onComplete();
      } else {
        router.push(destination);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [router, destination, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 dark:bg-[#030712]/90 backdrop-blur-xl transition-colors duration-200"
    >
      <TiftCenterLoader
        size="lg"
        text={`Accessing ${roleName} Portal...`}
      />
    </motion.div>
  );
}
