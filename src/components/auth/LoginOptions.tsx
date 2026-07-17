"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { BookOpen, GraduationCap, Library, Shield } from "lucide-react";

interface LoginOptionsProps {
  onSelect: (role: "teacher" | "student" | "library" | "admin") => void;
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.15 },
  },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 300 as const, damping: 24 as const },
  },
};

export function LoginOptions({ onSelect }: LoginOptionsProps) {
  return (
    <div className="w-full h-full flex flex-col justify-center px-8 md:px-14">
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900 mb-2">
          Sign In to TIFT
        </h1>
        <p className="text-gray-500 mb-10 text-sm leading-relaxed">
          Select your role to access the management portal.
        </p>
      </motion.div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="flex flex-col space-y-3"
      >
        <motion.div variants={item}>
          <Button
            variant="outline"
            size="lg"
            className="w-full justify-start px-5 group"
            onClick={() => onSelect("teacher")}
          >
            <BookOpen className="mr-4 h-5 w-5 text-gray-400 group-hover:text-primary-600 transition-colors" />
            <span>Teacher Login</span>
          </Button>
        </motion.div>

        <motion.div variants={item}>
          <Button
            variant="outline"
            size="lg"
            className="w-full justify-start px-5 group"
            onClick={() => onSelect("student")}
          >
            <GraduationCap className="mr-4 h-5 w-5 text-gray-400 group-hover:text-primary-600 transition-colors" />
            <span>Student Login</span>
          </Button>
        </motion.div>

        <motion.div variants={item}>
          <Button
            variant="outline"
            size="lg"
            className="w-full justify-start px-5 group"
            onClick={() => onSelect("library")}
          >
            <Library className="mr-4 h-5 w-5 text-gray-400 group-hover:text-primary-600 transition-colors" />
            <span>Library Student Login</span>
          </Button>
        </motion.div>

        <motion.div variants={item}>
          <Button
            variant="outline"
            size="lg"
            className="w-full justify-start px-5 group border-emerald-100 hover:border-emerald-300 hover:bg-emerald-50/50"
            onClick={() => onSelect("admin")}
          >
            <Shield className="mr-4 h-5 w-5 text-emerald-400 group-hover:text-emerald-600 transition-colors" />
            <span className="text-emerald-700 font-medium">Login as Admin</span>
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
