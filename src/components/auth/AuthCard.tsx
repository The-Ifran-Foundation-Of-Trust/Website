"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LoginOptions } from "./LoginOptions";
import { WelcomePanel } from "./WelcomePanel";
import { TeacherPanel } from "./TeacherPanel";
import { StudentPanel } from "./StudentPanel";
import { LibraryStudentPanel } from "./LibraryStudentPanel";
import { AdminLoginPanel } from "./AdminLoginPanel";
import { LoadingScreen } from "./LoadingScreen";
import { StudentRegistrationPanel } from "./StudentRegistrationPanel";
import { RegistrationPanel } from "./RegistrationPanel";
import { ForgotPasswordPanel } from "./ForgotPasswordPanel";

export type AuthView = "options" | "teacher" | "student" | "library" | "admin" | "register" | "register-teacher" | "register-library" | "forgot-password";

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
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const isFlipped = view !== "options";
  const isRegistration = view.startsWith("register");

  const handleSelect = useCallback((role: "teacher" | "student" | "library" | "admin") => {
    setDirection(1);
    setView(role);
  }, []);

  const handleBack = useCallback(() => {
    setDirection(-1);
    setView("options");
  }, []);

  const handleLoginSuccess = useCallback(() => {
    setIsAuthenticated(true);
  }, []);

  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePosition({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePosition({ x: 0, y: 0 });
  };

  return (
    <>
      <AnimatePresence>
        {isAuthenticated && (
          <LoadingScreen 
            roleName={view.charAt(0).toUpperCase() + view.slice(1)} 
            destination={`/dashboard/${view}`} 
          />
        )}
      </AnimatePresence>

      <div 
        className="w-full max-w-[1100px] mx-auto [perspective:2000px]"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <motion.div 
          className="bg-white/90 dark:bg-[#070b14]/95 backdrop-blur-2xl border border-white/80 dark:border-slate-800 rounded-3xl md:rounded-[2rem] overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.08)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)] transition-colors duration-300"
          animate={{ 
            scale: isAuthenticated ? 0.95 : 1, 
            opacity: isAuthenticated ? 0 : 1,
            rotateY: mousePosition.x * 10,
            rotateX: -mousePosition.y * 10,
          }}
          transition={{ 
            duration: 0.4, 
            ease: "easeOut",
            rotateY: { type: "spring", stiffness: 100, damping: 30 },
            rotateX: { type: "spring", stiffness: 100, damping: 30 }
          }}
          style={{ transformStyle: "preserve-3d" }}
        >
          <div className={`flex flex-col md:flex-row w-full ${isRegistration ? "min-h-[620px] md:h-[620px]" : "min-h-[580px] md:h-[580px]"}`}>
            {/* Left/Form Side */}
            <motion.div
              layout
              transition={panelTransition}
              className={`w-full md:w-1/2 flex flex-col ${isRegistration ? "justify-start overflow-y-auto custom-scrollbar" : "justify-center overflow-hidden"} relative bg-white/95 dark:bg-[#070b14]/95 backdrop-blur-3xl border-r border-slate-100 dark:border-slate-800/80 min-h-[580px] md:min-h-0 transition-colors duration-300`}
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
                    <TeacherPanel 
                      onBack={handleBack} 
                      onLoginSuccess={handleLoginSuccess} 
                      onRegister={() => { setDirection(1); setView("register-teacher"); }}
                      onForgotPassword={() => { setDirection(1); setView("forgot-password"); }}
                    />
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
                    <StudentPanel 
                      onBack={handleBack} 
                      onLoginSuccess={handleLoginSuccess}
                      onRegister={() => { setDirection(1); setView("register"); }}
                      onForgotPassword={() => { setDirection(1); setView("forgot-password"); }}
                    />
                  </motion.div>
                )}

                {view === "library" && (
                  <motion.div
                    key="library"
                    custom={direction}
                    variants={contentVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="w-full h-full"
                  >
                    <LibraryStudentPanel 
                      onBack={handleBack} 
                      onRegister={() => { setDirection(1); setView("register-library"); }}
                      onLoginSuccess={handleLoginSuccess}
                    />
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
                    className="w-full h-full"
                  >
                    <AdminLoginPanel 
                      onBack={handleBack} 
                      onLoginSuccess={handleLoginSuccess}
                    />
                  </motion.div>
                )}

                {view === "register" && (
                  <motion.div
                    key="register"
                    custom={direction}
                    variants={contentVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="w-full"
                  >
                    <StudentRegistrationPanel 
                      onBack={() => { setDirection(-1); setView("student"); }} 
                    />
                  </motion.div>
                )}

                {view === "register-teacher" && (
                  <motion.div
                    key="register-teacher"
                    custom={direction}
                    variants={contentVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="w-full"
                  >
                    <RegistrationPanel 
                      role="teacher"
                      onBack={() => { setDirection(-1); setView("teacher"); }} 
                    />
                  </motion.div>
                )}

                {view === "register-library" && (
                  <motion.div
                    key="register-library"
                    custom={direction}
                    variants={contentVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="w-full"
                  >
                    <RegistrationPanel 
                      role="library"
                      onBack={() => { setDirection(-1); setView("library"); }} 
                    />
                  </motion.div>
                )}

                {view === "forgot-password" && (
                  <motion.div
                    key="forgot-password"
                    custom={direction}
                    variants={contentVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="w-full h-full"
                  >
                    <ForgotPasswordPanel 
                      onBack={() => { setDirection(-1); setView("options"); }} 
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Right/Welcome Side */}
            <motion.div
              layout
              transition={panelTransition}
              className="hidden md:block w-full md:w-1/2 min-h-[300px] md:min-h-0 relative"
              style={{ order: isFlipped ? 1 : 2 }}
            >
              <WelcomePanel view={view} />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </>
  );
}
