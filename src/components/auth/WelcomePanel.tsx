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
    <div className="relative w-full h-full flex flex-col items-center justify-center text-center overflow-hidden bg-gradient-to-br from-blue-50 via-white to-indigo-50 text-slate-800 p-12">
      {/* Decorative glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute -top-20 -right-20 w-64 h-64 bg-blue-300/20 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -bottom-20 -left-20 w-72 h-72 bg-indigo-300/20 rounded-full blur-3xl"
          animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
        />
      </div>

      <motion.div
        key={view} // Animate on view change
        className="relative z-10 flex flex-col items-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
      >
        <h2 className="text-4xl font-bold mb-3 tracking-tight text-slate-800">
          {currentConfig.title}
        </h2>
        <p className="text-slate-500 mb-10 max-w-xs text-base font-medium leading-relaxed">
          {currentConfig.description}
        </p>

        <motion.div
          className={`relative w-64 h-64 rounded-3xl overflow-hidden shadow-xl ring-1 ring-slate-200 ${currentConfig.bgClass}`}
          whileHover={{ scale: 1.03 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          {currentConfig.bgClass === "" && (
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/10 to-transparent z-10 pointer-events-none" />
          )}
          <Image
            src={currentConfig.image}
            alt={currentConfig.alt}
            fill
            className={currentConfig.imageStyle}
            priority
          />
        </motion.div>

        <motion.p
          className="mt-8 text-xs text-slate-400 font-bold tracking-widest uppercase"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          TIFT Management System
        </motion.p>
      </motion.div>
    </div>
  );
}
