"use client";

import { motion } from "framer-motion";
import Image from "next/image";

type AuthView = "options" | "teacher" | "student" | "library" | "register" | "register-teacher" | "register-library" | "admin" | "forgot-password";

interface WelcomePanelProps {
  view: AuthView;
}

export function WelcomePanel({ view }: WelcomePanelProps) {
  // Configuration for different views
  const viewConfig = {
    options: {
      title: "Welcome to TIFT",
      description: "Select your role to access the TIFT Management portal.",
      image: "/tift_logo.png",
      alt: "TIFT Management Logo",
      imageStyle: "object-contain p-4",
      bgClass: "bg-white",
    },
    teacher: {
      title: "Teacher Portal",
      description: "Manage your classes, students, and track attendance seamlessly.",
      image: "/illustration.jpg",
      alt: "Teacher Illustration",
      imageStyle: "object-cover",
      bgClass: "",
    },
    "register-teacher": {
      title: "Teacher Registration",
      description: "Apply to join the faculty. Your request will be reviewed by an administrator.",
      image: "/illustration.jpg",
      alt: "Teacher Illustration",
      imageStyle: "object-cover",
      bgClass: "",
    },
    student: {
      title: "Student Portal",
      description: "Access your dashboard, check assignments, and view attendance.",
      image: "/student.png",
      alt: "Student Illustration",
      imageStyle: "object-contain p-4 scale-90",
      bgClass: "bg-white",
    },
    register: {
      title: "New Registration",
      description: "Submit an application to join our institute and begin learning.",
      image: "/student.png",
      alt: "Registration Illustration",
      imageStyle: "object-contain p-4 scale-90",
      bgClass: "bg-white",
    },
    library: {
      title: "Library Portal",
      description: "Manage digital archives, search books, and track reading progress.",
      image: "/library_student.png",
      alt: "Library Illustration",
      imageStyle: "object-contain p-4 scale-90",
      bgClass: "bg-white",
    },
    "register-library": {
      title: "Library Access",
      description: "Register for library access to view our digital archives.",
      image: "/library_student.png",
      alt: "Library Illustration",
      imageStyle: "object-contain p-4 scale-90",
      bgClass: "bg-white",
    },
    admin: {
      title: "Administrator",
      description: "Enterprise management and oversight for the TIFT network.",
      image: "/admin.jpg",
      alt: "Admin Illustration",
      imageStyle: "object-cover",
      bgClass: "",
    },
    "forgot-password": {
      title: "Account Recovery",
      description: "Reset your password securely using your registered email address.",
      image: "/tift_logo.png",
      alt: "Security Illustration",
      imageStyle: "object-contain p-4",
      bgClass: "bg-white",
    }
  };

  const currentConfig = viewConfig[view];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center text-center overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-800 dark:from-[#052e25] dark:via-[#07241e] dark:to-[#031410] dark:border-l dark:border-emerald-900/30 text-white p-8 md:p-12 transition-colors duration-300">
      {/* Decorative ambient glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute -top-20 -right-20 w-72 h-72 bg-emerald-400/25 dark:bg-emerald-500/10 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -bottom-20 -left-20 w-80 h-80 bg-teal-300/20 dark:bg-emerald-600/10 rounded-full blur-3xl"
          animate={{ scale: [1, 1.25, 1], opacity: [0.25, 0.5, 0.25] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
        />
      </div>

      <motion.div
        key={view}
        className="relative z-10 flex flex-col items-center max-w-sm"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.35 }}
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 dark:bg-emerald-950/60 border border-white/20 dark:border-emerald-500/20 backdrop-blur-sm text-xs font-semibold tracking-wider uppercase text-emerald-100 dark:text-emerald-300 mb-4">
          TIFT Portal
        </div>

        <h2 className="text-3xl md:text-4xl font-bold mb-3 tracking-tight text-white drop-shadow-sm">
          {currentConfig.title}
        </h2>
        <p className="text-emerald-100/90 dark:text-emerald-200/80 mb-8 max-w-xs text-sm md:text-base font-normal leading-relaxed">
          {currentConfig.description}
        </p>

        <motion.div
          className={`relative w-56 h-56 md:w-60 md:h-60 rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/25 dark:ring-emerald-500/20 ${currentConfig.bgClass} dark:bg-slate-900/90`}
          whileHover={{ scale: 1.03 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          {currentConfig.bgClass === "" && (
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/30 to-transparent z-10 pointer-events-none" />
          )}
          <Image
            src={currentConfig.image}
            alt={currentConfig.alt}
            fill
            sizes="(max-width: 768px) 224px, 240px"
            className={currentConfig.imageStyle}
            priority
          />
        </motion.div>

        <motion.p
          className="mt-7 text-xs text-emerald-200/75 dark:text-emerald-400/70 font-semibold tracking-widest uppercase"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Institutional Management Platform
        </motion.p>
      </motion.div>
    </div>
  );
}
