"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LoginOptions } from "./LoginOptions";
import { WelcomePanel } from "./WelcomePanel";
import { TeacherPanel } from "./TeacherPanel";
import { StudentPanel } from "./StudentPanel";
import { Button } from "@/components/ui/Button";
import { ArrowLeft } from "lucide-react";

type AuthView = "options" | "teacher" | "student" | "admin";

const panelTransition = {
  type: "spring" as const,
  stiffness: 260,
  damping: 30,
  mass: 1,
};

const contentVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? 40 : -40,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -40 : 40,
  }),
};

export function AuthCard() {
  const [view, setView] = useState<AuthView>("options");
  const [direction, setDirection] = useState(1);

  const isFlipped = view !== "options";

  const handleSelect = useCallback((role: "teacher" | "student" | "admin") => {
    setDirection(1);
    setView(role);
  }, []);

  const handleBack = useCallback(() => {
    setDirection(-1);
    setView("options");
  }, []);

  return (
    <div className="w-full max-w-[1100px] mx-auto">
      <div className="glass-card rounded-3xl md:rounded-[2rem] overflow-hidden shadow-glass-lg">
        <div className="flex flex-col md:flex-row w-full min-h-[580px] md:h-[580px]">
          {/* Left/Form Side */}
          <motion.div
            layout
            transition={panelTransition}
            className="w-full md:w-1/2 relative bg-white/60"
            style={{ order: isFlipped ? 2 : 1 }}
          >
            <AnimatePresence mode="wait" custom={direction}>
              {view === "options" && (
                <motion.div
                  key="options"
                  custom={direction}
                  variants={contentVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="w-full h-full"
                >
                  <LoginOptions onSelect={handleSelect} />
                </motion.div>
              )}

              {view === "teacher" && (
                <motion.div
                  key="teacher"
                  custom={direction}
                  variants={contentVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="w-full h-full"
                >
                  <TeacherPanel onBack={handleBack} />
                </motion.div>
              )}

              {view === "student" && (
                <motion.div
                  key="student"
                  custom={direction}
                  variants={contentVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="w-full h-full"
                >
                  <StudentPanel onBack={handleBack} />
                </motion.div>
              )}

              {view === "admin" && (
                <motion.div
                  key="admin"
                  custom={direction}
                  variants={contentVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="w-full h-full flex flex-col items-center justify-center p-12 text-center"
                >
                  <motion.div
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1 }}
                  >
                    <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                      Admin Portal
                    </h2>
                    <p className="text-gray-500 mb-8 text-sm">
                      This section is currently under construction.
                    </p>
                    <Button variant="outline" onClick={handleBack}>
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Go Back
                    </Button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Right/Welcome Side */}
          <motion.div
            layout
            transition={panelTransition}
            className="w-full md:w-1/2 min-h-[300px] md:min-h-0 relative"
            style={{ order: isFlipped ? 1 : 2 }}
          >
            <WelcomePanel />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
