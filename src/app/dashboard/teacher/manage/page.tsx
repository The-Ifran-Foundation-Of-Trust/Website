"use client";

import { motion } from "framer-motion";
import { ManageStudentsTable } from "@/components/dashboard/ManageStudentsTable";

export default function ManageStudentsPage() {
  return (
    <div className="w-full h-full flex flex-col pb-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8"
      >
        <p className="text-emerald-600 dark:text-emerald-400 font-medium tracking-wide text-xs uppercase">Administration</p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-gray-900 dark:text-white">Manage Students</h1>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="flex-1 min-h-0"
      >
        <ManageStudentsTable />
      </motion.div>
    </div>
  );
}
