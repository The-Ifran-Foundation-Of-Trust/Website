"use client";

import { motion } from "framer-motion";
import { StudentTable } from "@/components/dashboard/StudentTable";

export default function StudentsDashboardPage() {
  return (
    <div className="w-full h-full flex flex-col pb-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8"
      >
        <p className="text-emerald-600 font-medium tracking-wide text-sm mb-1 uppercase">Students Directory</p>
        <h1 className="text-4xl font-semibold tracking-tight text-gray-900">All Students</h1>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="flex-1 min-h-0"
      >
        <StudentTable />
      </motion.div>
    </div>
  );
}
