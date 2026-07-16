"use client";

import { motion } from "framer-motion";
import Image from "next/image";

export function WelcomePanel() {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center text-center overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white p-12">
      {/* Decorative glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute -top-20 -right-20 w-64 h-64 bg-accent-300/20 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -bottom-20 -left-20 w-72 h-72 bg-primary-400/20 rounded-full blur-3xl"
          animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
        />
      </div>

      <motion.div
        className="relative z-10 flex flex-col items-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <h2 className="text-4xl font-semibold mb-3 tracking-tight">
          Welcome Back
        </h2>
        <p className="text-emerald-100/70 mb-10 max-w-xs text-base font-light leading-relaxed">
          Access your TIFT Management dashboard to manage attendance, classes, and student performance.
        </p>

        <motion.div
          className="relative w-64 h-64 rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/15"
          whileHover={{ scale: 1.03 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-primary-900/30 to-transparent z-10 pointer-events-none" />
          <Image
            src="/illustration.jpg"
            alt="Education Illustration — Teacher with students in a classroom"
            fill
            className="object-cover"
            priority
          />
        </motion.div>

        <motion.p
          className="mt-8 text-xs text-emerald-200/40 tracking-wide uppercase"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          TIFT Management System
        </motion.p>
      </motion.div>
    </div>
  );
}
